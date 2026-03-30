import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { ChevronRight, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const SurveyTaker = ({ survey, onComplete, token, participantId, onBack }) => {
  const { toast } = useToast();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  
  useEffect(() => {
    const fetchSurveyData = async () => {
      if (!survey?.id || !participantId) return;
      
      setLoading(true);
      try {
        // Fetch questions
        const { data: questionsData, error: questionsError } = await supabase.functions.invoke('get-survey-questions', {
          body: { survey_id: survey.id },
        });
        if (questionsError) throw new Error(`Soru yükleme hatası: ${questionsError.message}`);
        if (questionsData.error) throw new Error(`API hatası: ${questionsData.error}`);
        
        const fetchedQuestions = questionsData || [];
        setQuestions(fetchedQuestions);

        // Fetch previous answers
        const { data: answersData, error: answersError } = await supabase
          .from('survey_answers')
          .select('question_id, answer')
          .eq('participant_id', participantId)
          .eq('survey_id', survey.id);
        
        if (answersError) throw new Error(`Önceki cevaplar yüklenemedi: ${answersError.message}`);

        const previousAnswers = answersData.reduce((acc, ans) => {
          acc[ans.question_id] = ans.answer;
          return acc;
        }, {});
        setAnswers(previousAnswers);

        // Determine starting question
        const firstUnansweredIndex = fetchedQuestions.findIndex(q => !previousAnswers.hasOwnProperty(q.id));
        setCurrentQuestionIndex(firstUnansweredIndex === -1 ? fetchedQuestions.length - 1 : firstUnansweredIndex);

      } catch (error) {
        toast({
          variant: "destructive",
          title: "Hata",
          description: `Anket verileri yüklenirken bir sorun oluştu: ${error.message}`
        });
        setQuestions([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSurveyData();
  }, [survey, participantId, toast]);

  const saveAnswer = useCallback(async (questionId, value) => {
    if (isCompleted) return;
    setIsSaving(true);
    try {
      const { error } = await supabase.functions.invoke('save-survey-answer', {
        body: {
          survey_id: survey.id,
          question_id: questionId,
          answer: value,
          token: token, // Token is used to find participant_id in the edge function
        },
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Failed to save answer:', error);
      toast({
        variant: 'destructive',
        title: 'Cevap Kaydedilemedi',
        description: 'Cevabınız kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.',
      });
    } finally {
      setIsSaving(false);
    }
  }, [survey.id, token, isCompleted, toast]);

  const handleAnswerChange = (questionId, value) => {
    if (isCompleted) return;
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);
    saveAnswer(questionId, value);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    toast({ title: 'Lütfen Bekleyin', description: 'Uygulama tamamlanıyor...' });
    
    const currentQuestionId = questions[currentQuestionIndex]?.id;
    if (currentQuestionId && answers[currentQuestionId] && !isCompleted) {
      await saveAnswer(currentQuestionId, answers[currentQuestionId]);
    }
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setIsSubmitting(false);
    setIsCompleted(true);
    toast({
      variant: 'default',
      title: 'Uygulama Tamamlandı',
      description: 'Cevaplarınız başarıyla gönderildi. Sonuçlarınız işleniyor.',
      className: 'bg-green-100 border-green-400 text-green-800'
    });
    onComplete(survey.id);
  };

  if (loading) {
    return <div className="text-center p-10 flex items-center justify-center"><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Uygulama yükleniyor...</div>;
  }

  if (questions.length === 0) {
    return (
        <div className="text-center p-10 bg-white rounded-lg shadow-md">
            <h3 className="text-xl font-semibold text-gray-700">Bu uygulama için henüz soru bulunmuyor.</h3>
            <Button onClick={onBack} variant="outline" className="mt-4">
                <ArrowLeft className="mr-2 h-4 w-4" /> Geri Dön
            </Button>
        </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isButtonDisabled = !answers[currentQuestion?.id] || isSubmitting || isSaving || isCompleted;
  
  const renderQuestionInput = () => {
    if (!currentQuestion) return null;
    
    let options = Array.isArray(currentQuestion.options) ? currentQuestion.options : [];
    const disabled = isCompleted;

    switch (currentQuestion.type) {
      case 'multiple_choice':
      case 'multiple':
        return (
          <RadioGroup
            value={answers[currentQuestion.id] || ''}
            onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
            className="space-y-3"
            disabled={disabled}
          >
            {options.map((option, i) => (
              <div key={i} className={`flex items-center space-x-3 p-4 border rounded-lg transition-colors ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'hover:bg-gray-50'}`}>
                <RadioGroupItem value={option} id={`${currentQuestion.id}-${i}`} disabled={disabled} />
                <Label htmlFor={`${currentQuestion.id}-${i}`} className={`flex-1 text-lg ${disabled ? 'text-gray-500' : ''}`}>{option}</Label>
              </div>
            ))}
          </RadioGroup>
        );
      default:
        return <Input disabled value="Bilinmeyen soru tipi" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white p-8 rounded-xl shadow-2xl max-w-3xl mx-auto"
    >
        {isCompleted && (
          <Alert className="mb-6 bg-green-50 border-green-300">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-800 font-bold">Uygulama Tamamlandı!</AlertTitle>
            <AlertDescription className="text-green-700">
              Cevaplarınızı başarıyla gönderdiniz. Sonuçlarınız işleniyor.
            </AlertDescription>
          </Alert>
        )}

        <div className="relative mb-6">
            {!isCompleted && (
              <Button onClick={onBack} variant="ghost" className="absolute -left-4 -top-2">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Geri
              </Button>
            )}
            <div className="flex justify-between items-center mb-2 text-sm text-gray-500 pt-8">
            <span>Soru {currentQuestionIndex + 1} / {questions.length}</span>
            <div className="flex items-center">
                {isSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                <span className={isSaving ? 'text-gray-500' : 'text-green-600'}>{isCompleted ? 'Tamamlandı' : isSaving ? 'Kaydediliyor...' : 'Kaydedildi'}</span>
            </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
            <motion.div
                className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2.5 rounded-full"
                style={{ width: `${progress}%` }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
            />
            </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion?.id}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800">{currentQuestion?.question_text}</h2>
          </div>
          <div className="my-10">
            {renderQuestionInput()}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between items-center mt-8">
         <Button 
            onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
            variant="ghost"
            disabled={currentQuestionIndex === 0 || isCompleted}
          >
            Önceki Soru
         </Button>
         {isCompleted ? (
            <Button onClick={onBack} size="lg">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Listeye Geri Dön
            </Button>
         ) : (
            <Button
                onClick={isLastQuestion ? handleSubmit : handleNextQuestion}
                size="lg"
                disabled={isButtonDisabled}
            >
                {isSubmitting ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> :
                isLastQuestion ? (
                    <>
                    Uygulamayı Bitir <CheckCircle className="w-5 h-5 ml-2" />
                    </>
                ) : (
                    <>
                    Sonraki Soru <ChevronRight className="w-5 h-5 ml-2" />
                    </>
                )}
            </Button>
         )}
      </div>
    </motion.div>
  );
};

export default SurveyTaker;
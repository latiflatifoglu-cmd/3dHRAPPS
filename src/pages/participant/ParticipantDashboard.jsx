import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import SurveyList from '@/components/participant/SurveyList';
import SurveyTaker from '@/components/participant/SurveyTaker';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { LogOut, Loader2, AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';

const ParticipantDashboard = () => {
  const [token, setToken] = useState(null);
  const [participantId, setParticipantId] = useState(null);
  const [surveys, setSurveys] = useState([]);
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const initializeParticipant = async () => {
      const storedToken = localStorage.getItem('participantToken');
      if (!storedToken) {
        toast({
          variant: "destructive",
          title: "Oturum Geçersiz",
          description: "Lütfen tekrar giriş yapın.",
        });
        navigate('/participant/login');
        setLoading(false);
        return;
      }
      setToken(storedToken);

      try {
        const { data: participantData, error: participantError } = await supabase.functions.invoke('save-survey-answer', {
            body: { token: storedToken, get_participant_id_only: true }
        });

        if (participantError) throw new Error(`Katılımcı doğrulanırken hata: ${participantError.message}`);
        if (participantData.error) throw new Error(participantData.error);
        if (!participantData.participant_id) throw new Error("Katılımcı kimliği bulunamadı.");

        setParticipantId(participantData.participant_id);
      } catch (err) {
        setError(`Oturum başlatılamadı: ${err.message}`);
        setLoading(false);
      }
    };

    initializeParticipant();
  }, [navigate, toast]);

  useEffect(() => {
    const fetchSurveys = async () => {
      if (!token || !participantId) return;

      setLoading(true);
      setError(null);

      try {
        const { data, error: functionError } = await supabase.functions.invoke('get-surveys-by-token', {
          body: { token_value: token },
        });

        if (functionError) throw new Error(`Servis hatası: ${functionError.message}`);
        if (data.error) throw new Error(data.error);
        
        const completedSurveys = JSON.parse(localStorage.getItem(`completedSurveys_${token}`)) || [];
        const surveysWithStatus = data.map(survey => ({
          ...survey,
          status: completedSurveys.includes(survey.id) ? 'completed' : survey.status || 'new',
        }));
        
        setSurveys(surveysWithStatus);
      } catch (err) {
        setError(`Uygulamalar yüklenemedi: ${err.message}`);
        toast({
          variant: "destructive",
          title: "Hata",
          description: `Uygulamalar alınırken bir sorun oluştu.`,
        });
      } finally {
        setLoading(false);
      }
    };

    if (token && participantId) {
        fetchSurveys();
    }
  }, [token, participantId, toast]);

  const handleSelectSurvey = (survey) => {
    if (survey.status === 'completed') {
      toast({
        title: 'Uygulama Tamamlanmış',
        description: 'Bu uygulamayı daha önce tamamladınız.',
      });
      return;
    }
    setSelectedSurvey(survey);
  };

  const handleCompleteSurvey = async (completedSurveyId) => {
    setSurveys(prevSurveys => 
      prevSurveys.map(s => 
        s.id === completedSurveyId ? { ...s, status: 'completed' } : s
      )
    );
    
    const completedSurveys = JSON.parse(localStorage.getItem(`completedSurveys_${token}`)) || [];
    if (!completedSurveys.includes(completedSurveyId)) {
        localStorage.setItem(`completedSurveys_${token}`, JSON.stringify([...completedSurveys, completedSurveyId]));
    }
    
    try {
        if (!participantId) throw new Error("Katılımcı kimliği bulunamadı.");

        const { error: processError } = await supabase.functions.invoke('process-survey-completion', {
            body: {
                participant_id: participantId,
                survey_id: completedSurveyId,
            }
        });

        if (processError) throw processError;

        toast({
            title: "Rapor Oluşturuluyor",
            description: "Sonuçlarınız işleniyor ve raporunuz hazırlanıyor.",
        });

    } catch(error) {
        console.error("Error triggering survey completion processing:", error);
        toast({
            variant: "destructive",
            title: "Rapor Oluşturma Başarısız",
            description: `Sonuçlarınız işlenirken bir hata oluştu: ${error.message}`
        });
    }
  };
  
  const handleBackToList = () => {
      setSelectedSurvey(null);
  }

  const handleLogout = () => {
    localStorage.removeItem('participantToken');
    setToken(null);
    setParticipantId(null);
    toast({
      title: "Çıkış Yapıldı",
      description: "Güvenli bir şekilde çıkış yaptınız.",
    });
    navigate('/participant/login');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };
  
  const renderContent = () => {
    if (loading) {
      return (
        <div className="text-center p-10 flex items-center justify-center">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Yükleniyor...
        </div>
      );
    }
    
    if (error) {
     return (
        <div className="text-center py-16 px-6 bg-white rounded-xl shadow-md border border-red-200">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-red-700">Bir Hata Oluştu</h3>
            <p className="text-gray-600 mt-2">{error}</p>
        </div>
      );
    }

    if (selectedSurvey) {
      return (
        <SurveyTaker
          survey={selectedSurvey}
          token={token}
          participantId={participantId}
          onComplete={handleCompleteSurvey}
          onBack={handleBackToList}
        />
      );
    }

    return <SurveyList onSelectSurvey={handleSelectSurvey} surveys={surveys} />;
  };

  if (!token && !loading) {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>Katılımcı Paneli - 3dHR Platform</title>
        <meta name="description" content="3dHR Platform katılımcı uygulamaları paneli." />
      </Helmet>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-10 px-4 sm:px-6 lg:px-8">
        <header className="max-w-5xl mx-auto mb-8">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">3D</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Katılımcı Paneli</h1>
                <p className="text-sm text-gray-500 truncate max-w-[200px] sm:max-w-xs">Token: {token}</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline" size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Çıkış Yap
            </Button>
          </div>
        </header>
        <main className="max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedSurvey ? 'taker' : 'list'}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </>
  );
};

export default ParticipantDashboard;
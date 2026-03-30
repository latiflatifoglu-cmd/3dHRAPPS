import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Edit, Trash2, ListPlus, ArrowUp, ArrowDown, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';

const QuestionManagement = ({ surveyId }) => {
  const { toast } = useToast();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [formData, setFormData] = useState({ survey_id: surveyId, text: '', type: 'multiple', options: '', order_index: 0 });
  const [bulkText, setBulkText] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchQuestions = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('survey_id', surveyId)
      .order('order_index');
    if (error) {
      toast({ title: "Hata", description: "Sorular getirilemedi.", variant: 'destructive' });
      console.error(error);
    } else {
      setQuestions(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (surveyId) {
      fetchQuestions();
    }
  }, [surveyId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    
    const optionsArray = formData.type === 'multiple' || formData.type === 'dropdown' ? formData.options.split(',').map(o => o.trim()).filter(o => o) : [];

    let error;
    if (editingQuestion) {
      const { error: updateError } = await supabase
        .from('questions')
        .update({ text: formData.text, type: formData.type, options: optionsArray })
        .eq('id', editingQuestion.id);
      error = updateError;
    } else {
      const { data, error: countError } = await supabase.from('questions').select('id', { count: 'exact', head: true }).eq('survey_id', surveyId);
      if (countError) {
        toast({ title: 'Hata', description: countError.message, variant: 'destructive' });
        setFormLoading(false);
        return;
      }
      
      const { error: insertError } = await supabase
        .from('questions')
        .insert([{
          survey_id: surveyId,
          text: formData.text,
          type: formData.type,
          options: optionsArray,
          order_index: data || 0
        }]);
      error = insertError;
    }

    if (error) {
      toast({ title: "İşlem Başarısız", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Başarılı!", description: `Soru başarıyla ${editingQuestion ? 'güncellendi' : 'eklendi'}.` });
      setIsFormOpen(false);
      fetchQuestions();
    }
    setFormLoading(false);
  };
  
  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    const lines = bulkText.split('\n').filter(line => line.trim() !== '');
    const newQuestions = lines.map((line, index) => {
      const [type, text, optionsStr] = line.split(';');
      const options = optionsStr ? optionsStr.split(',').map(o => o.trim()) : [];
      return { survey_id: surveyId, text, type, options, order_index: questions.length + index };
    });

    const { error } = await supabase.from('questions').insert(newQuestions);

    if (error) {
      toast({ title: 'Toplu Ekleme Başarısız', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Başarılı!', description: `${newQuestions.length} soru eklendi.` });
      setIsBulkOpen(false);
      setBulkText('');
      fetchQuestions();
    }
    setFormLoading(false);
  };
  
  const handleEdit = (question) => {
    setEditingQuestion(question);
    setFormData({ 
      survey_id: question.survey_id, 
      text: question.text, 
      type: question.type, 
      options: (question.options || []).join(', '),
      order_index: question.order_index
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from('questions').delete().eq('id', id);
    if (error) {
      toast({ title: 'Silme Başarısız', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Başarılı!', description: 'Soru silindi.' });
      fetchQuestions();
    }
  };
  
  const handleMove = async (questionId, direction) => {
    const currentIndex = questions.findIndex(q => q.id === questionId);
    if (currentIndex < 0) return;

    const targetIndex = currentIndex + direction;
    if (targetIndex < 0 || targetIndex >= questions.length) return;

    const updates = [
      supabase.from('questions').update({ order_index: targetIndex }).eq('id', questions[currentIndex].id),
      supabase.from('questions').update({ order_index: currentIndex }).eq('id', questions[targetIndex].id),
    ];
    
    const results = await Promise.all(updates);
    const hasError = results.some(res => res.error);

    if (hasError) {
      toast({ title: 'Sıralama Başarısız', description: 'Soru sırası güncellenirken hata oluştu.', variant: 'destructive' });
    } else {
      fetchQuestions();
    }
  };

  const getTypeLabel = (type) => ({
      multiple: 'Çoktan Seçmeli', text: 'Açık Uçlu', rating: 'Derecelendirme',
      yes_no: 'Evet/Hayır', dropdown: 'Açılır Menü'
  }[type] || type);

  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">Uygulama Soruları</h3>
        <div className="flex gap-2">
          <Dialog open={isBulkOpen} onOpenChange={setIsBulkOpen}>
            <DialogTrigger asChild><Button size="sm" variant="outline"><ListPlus className="w-4 h-4 mr-2" />Toplu Ekle</Button></DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader><DialogTitle>Toplu Soru Ekle</DialogTitle></DialogHeader>
              <p className="text-sm text-muted-foreground">Her satıra bir soru ekleyin. Format: `tür;soru metni;seçenek1,seçenek2`</p>
              <p className="text-xs text-muted-foreground">Türler: multiple, text, rating, yes_no, dropdown</p>
              <form onSubmit={handleBulkSubmit} className="space-y-4">
                <Textarea value={bulkText} onChange={(e) => setBulkText(e.target.value)} rows={10} placeholder="multiple;Hangi rengi seversin?;Mavi,Kırmızı,Yeşil&#10;text;Kendini anlatır mısın?;" disabled={formLoading}/>
                <Button type="submit" className="w-full" disabled={formLoading}>{formLoading ? <Loader2 className="animate-spin" /> : 'Toplu Ekle'}</Button>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={isFormOpen} onOpenChange={(isOpen) => {
            if(!isOpen) { setEditingQuestion(null); setFormData({ survey_id: surveyId, text: '', type: 'multiple', options: '', order_index: 0 }); }
            setIsFormOpen(isOpen)
          }}>
            <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" />Yeni Soru</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{editingQuestion ? 'Soru Düzenle' : 'Yeni Soru Ekle'}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="text">Soru Metni</Label>
                  <Input id="text" value={formData.text} onChange={(e) => setFormData({ ...formData, text: e.target.value })} required disabled={formLoading}/>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Soru Tipi</Label>
                  <select id="type" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" disabled={formLoading}>
                    <option value="multiple">Çoktan Seçmeli</option>
                    <option value="text">Açık Uçlu</option>
                    <option value="rating">Derecelendirme (1-5)</option>
                    <option value="yes_no">Evet/Hayır</option>
                    <option value="dropdown">Açılır Menü</option>
                  </select>
                </div>
                {['multiple', 'dropdown'].includes(formData.type) && (
                  <div className="space-y-2">
                    <Label htmlFor="options">Seçenekler (virgülle ayırın)</Label>
                    <Input id="options" value={formData.options} onChange={(e) => setFormData({ ...formData, options: e.target.value })} placeholder="Seçenek 1, Seçenek 2" disabled={formLoading}/>
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={formLoading}>{formLoading ? <Loader2 className="animate-spin" /> : (editingQuestion ? 'Güncelle' : 'Ekle')}</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading ? <div className="flex justify-center py-4"><Loader2 className="w-6 h-6 animate-spin"/></div> : (
        <div className="space-y-3">
          {questions.length > 0 ? questions.map((question, index) => (
            <motion.div key={question.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }} className="border-l-4 border-purple-500 bg-white p-3 rounded-r-lg flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center">
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleMove(question.id, -1)} disabled={index === 0}><ArrowUp className="w-4 h-4" /></Button>
                  <span className="font-bold text-lg text-purple-600">{index + 1}</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleMove(question.id, 1)} disabled={index === questions.length - 1}><ArrowDown className="w-4 h-4" /></Button>
                </div>
                <div>
                  <p className="font-medium text-gray-800">{question.text}</p>
                  <p className="text-xs text-gray-500">{getTypeLabel(question.type)}{question.options?.length > 0 ? ` | ${question.options.join(', ')}` : ''}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(question)}><Edit className="w-4 h-4 text-blue-600" /></Button>
                <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => handleDelete(question.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </motion.div>
          )) : (
              <p className="text-center text-gray-500 py-4">Bu uygulama için henüz soru eklenmemiş.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionManagement;
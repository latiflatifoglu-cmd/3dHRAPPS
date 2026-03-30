import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from '@/components/ui/use-toast';
import { Plus, Edit, Trash2, FileText, ChevronDown, HelpCircle, Loader2 } from 'lucide-react';
import QuestionManagement from '@/components/admin/QuestionManagement';
import { supabase } from '@/lib/customSupabaseClient';

const SurveyManagement = () => {
  const { toast } = useToast();
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSurvey, setEditingSurvey] = useState(null);
  const [formData, setFormData] = useState({ title: '', description: '', duration: '', instructions: '' });
  const [formLoading, setFormLoading] = useState(false);

  const fetchSurveys = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('surveys').select('*').order('created_at');
    if (error) {
      toast({ title: 'Hata', description: 'Uygulamalar getirilemedi.', variant: 'destructive' });
      console.error(error);
    } else {
      setSurveys(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSurveys();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    let error;
    if (editingSurvey) {
      const { error: updateError } = await supabase.from('surveys').update(formData).eq('id', editingSurvey.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase.from('surveys').insert([formData]);
      error = insertError;
    }

    if (error) {
      toast({ title: "İşlem Başarısız", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Başarılı!", description: `Uygulama başarıyla ${editingSurvey ? 'güncellendi' : 'oluşturuldu'}.` });
      setIsDialogOpen(false);
      fetchSurveys();
    }
    setFormLoading(false);
  };

  const handleEdit = (survey) => {
    setEditingSurvey(survey);
    setFormData({ title: survey.title, description: survey.description || '', duration: survey.duration || '', instructions: survey.instructions || '' });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from('surveys').delete().eq('id', id);
    if (error) {
      toast({ title: "Silme Başarısız", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Başarılı!", description: "Uygulama başarıyla silindi." });
      fetchSurveys();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Uygulama & Soru Yönetimi</h2>
        <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
          if (!isOpen) {
            setEditingSurvey(null);
            setFormData({ title: '', description: '', duration: '', instructions: '' });
          }
          setIsDialogOpen(isOpen);
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Yeni Uygulama
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle>{editingSurvey ? 'Uygulama Düzenle' : 'Yeni Uygulama Ekle'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Uygulama Başlığı</Label>
                <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required disabled={formLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Açıklama</Label>
                <Input id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} disabled={formLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Süre</Label>
                <Input id="duration" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} placeholder="örn: 15 dakika" disabled={formLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="instructions">Başlangıç Yönergesi</Label>
                <Textarea id="instructions" value={formData.instructions} onChange={(e) => setFormData({ ...formData, instructions: e.target.value })} placeholder="Katılımcıların uygulamaya başlamadan önce göreceği talimatları buraya yazın." rows={5} disabled={formLoading} />
              </div>
              <Button type="submit" className="w-full" disabled={formLoading}>
                {formLoading ? <Loader2 className="animate-spin" /> : (editingSurvey ? 'Güncelle' : 'Ekle')}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center h-48">
            <Loader2 className="w-8 h-8 animate-spin text-gray-500" />
        </div>
      ) : (
        <div className="grid gap-4">
          {surveys.length > 0 ? surveys.map((survey, index) => (
            <motion.div
              key={survey.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <Collapsible>
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900">{survey.title}</h3>
                      <p className="text-sm text-gray-600">{survey.description}</p>
                      <p className="text-sm text-gray-500 mt-1">Süre: {survey.duration}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-end">
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" size="sm">
                         <HelpCircle className="w-4 h-4 mr-2" /> Soruları Yönet <ChevronDown className="w-4 h-4 ml-2" />
                      </Button>
                    </CollapsibleTrigger>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(survey)}><Edit className="w-4 h-4" /></Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(survey.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
                <CollapsibleContent className="mt-4 pt-4 border-t">
                  <QuestionManagement surveyId={survey.id} />
                </CollapsibleContent>
              </Collapsible>
            </motion.div>
          )) : (
            <p className="text-center text-gray-500 py-6">Henüz bir uygulama eklenmemiş.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default SurveyManagement;
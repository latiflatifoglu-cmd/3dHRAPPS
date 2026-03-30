import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Edit, Trash2, Building2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { logActivity } from '@/lib/logger';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const CompanyManagement = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [formLoading, setFormLoading] = useState(false);

  const fetchCompanies = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('companies').select('*').order('name');
    if (error) {
      toast({ title: 'Hata', description: 'Kurumlar getirilirken bir hata oluştu.', variant: 'destructive' });
      console.error(error);
    } else {
      setCompanies(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    let error;
    if (editingCompany) {
      const { error: updateError } = await supabase.from('companies').update(formData).eq('id', editingCompany.id);
      error = updateError;
      if (!error) {
          await logActivity({
              action: 'UPDATE',
              resource: 'Company',
              details: `Updated company: ${formData.name}`,
              user,
              companyId: editingCompany.id
          });
      }
    } else {
      const { data, error: insertError } = await supabase.from('companies').insert([formData]).select().single();
      error = insertError;
      if (!error && data) {
          await logActivity({
              action: 'CREATE',
              resource: 'Company',
              details: `Created company: ${formData.name}`,
              user,
              companyId: data.id
          });
      }
    }

    if (error) {
      toast({ title: "İşlem Başarısız", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Başarılı!", description: `Kurum başarıyla ${editingCompany ? 'güncellendi' : 'oluşturuldu'}.` });
      setIsDialogOpen(false);
      setEditingCompany(null);
      setFormData({ name: '', email: '', phone: '' });
      fetchCompanies();
    }
    setFormLoading(false);
  };

  const handleEdit = (company) => {
    setEditingCompany(company);
    setFormData({ name: company.name, email: company.email || '', phone: company.phone || '' });
    setIsDialogOpen(true);
  };

  const handleDelete = async (company) => {
    const { error } = await supabase.from('companies').delete().eq('id', company.id);
    if (error) {
      toast({ title: "Silme Başarısız", description: error.message, variant: "destructive" });
    } else {
      await logActivity({
          action: 'DELETE',
          resource: 'Company',
          details: `Deleted company: ${company.name}`,
          user,
          companyId: company.id
      });
      toast({ title: "Başarılı!", description: "Kurum başarıyla silindi." });
      fetchCompanies();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Kurum Yönetimi</h2>
        <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
          if (!isOpen) {
            setEditingCompany(null);
            setFormData({ name: '', email: '', phone: '' });
          }
          setIsDialogOpen(isOpen);
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Yeni Kurum
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCompany ? 'Kurum Düzenle' : 'Yeni Kurum Ekle'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Kurum Adı</Label>
                <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required disabled={formLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-posta</Label>
                <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} disabled={formLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefon</Label>
                <Input id="phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} disabled={formLoading} />
              </div>
              <Button type="submit" className="w-full" disabled={formLoading}>
                {formLoading ? <Loader2 className="animate-spin" /> : (editingCompany ? 'Güncelle' : 'Ekle')}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? <div className="flex justify-center"><Loader2 className="animate-spin w-8 h-8" /></div> : (
        <div className="grid gap-4">
          {companies.map((company, index) => (
            <motion.div
              key={company.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900">{company.name}</h3>
                    <p className="text-sm text-gray-600">{company.email}</p>
                    <p className="text-sm text-gray-600">{company.phone}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(company)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(company)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
          {companies.length === 0 && <p className="text-center text-gray-500 py-4">Henüz bir kurum eklenmemiş.</p>}
        </div>
      )}
    </div>
  );
};

export default CompanyManagement;
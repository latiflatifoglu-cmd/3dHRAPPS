import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Trash2, Users, Loader2, Edit, AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { adminSupabase } from '@/lib/adminSupabaseClient';
import { logActivity } from '@/lib/logger';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const CompanyUserManagement = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({ email: '', password: '', full_name: '', company_id: '' });
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [isAdminClientMissing, setIsAdminClientMissing] = useState(!adminSupabase);

  const fetchUsersAndCompanies = useCallback(async () => {
    setLoading(true);
    if (isAdminClientMissing) {
      toast({
        title: 'Admin Client Error',
        description: 'Admin features are disabled due to a configuration issue.',
        variant: 'destructive',
      });
      setLoading(false);
      return;
    }

    try {
      const { data: companyData, error: companyError } = await supabase.from('companies').select('id, name');
      if (companyError) throw companyError;
      setCompanies(companyData);

      const { data: companyUsersData, error: companyUsersError } = await supabase
        .from('company_users')
        .select('user_id, company_id, companies(name)')
        .eq('role', 'company_admin');
      if (companyUsersError) throw companyUsersError;
      
      if (companyUsersData.length === 0) {
        setUsers([]);
        setLoading(false);
        return;
      }
      
      const authUserIds = companyUsersData.map(u => u.user_id);
      
      const { data: { users: authUserList }, error: adminUsersError } = await adminSupabase.auth.admin.listUsers({
          page: 1,
          perPage: 1000,
      });

      if (adminUsersError) throw adminUsersError;

      const authUserMap = new Map(authUserList.map(u => [u.id, u]));

      const formattedUsers = companyUsersData
        .map(cu => {
          const authUser = authUserMap.get(cu.user_id);
          if (!authUser || !cu.companies) return null;
          
          return {
            id: authUser.id,
            auth_id: authUser.id,
            full_name: authUser.user_metadata?.full_name || authUser.email,
            email: authUser.email,
            company_name: cu.companies.name,
            company_id: cu.company_id
          };
        })
        .filter(Boolean);

      setUsers(formattedUsers);
    } catch (error) {
      toast({ title: 'Hata', description: `Veriler getirilemedi: ${error.message}`, variant: 'destructive' });
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [toast, isAdminClientMissing]);

  useEffect(() => {
    fetchUsersAndCompanies();
  }, [fetchUsersAndCompanies]);
  
  const handleAdminFeatureClick = () => {
    if(isAdminClientMissing) {
      toast({
        title: "Admin Yapılandırması Eksik",
        description: "Bu özellik için yönetici istemcisi (admin client) düzgün yapılandırılamadı. Lütfen sistem yöneticinizle görüşün.",
        variant: "destructive",
      });
      return true;
    }
    return false;
  }

  const handleEdit = (user) => {
    if (handleAdminFeatureClick()) return;
    setEditingUser(user);
    setFormData({
      email: user.email,
      full_name: user.full_name,
      company_id: user.company_id,
      password: ''
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(handleAdminFeatureClick()) return;

    setFormLoading(true);

    if (editingUser) {
        const { error: updateUserError } = await adminSupabase.auth.admin.updateUserById(
            editingUser.id,
            { user_metadata: { full_name: formData.full_name, role: 'company_admin' } }
        );
        if (updateUserError) {
            toast({ title: "Güncelleme Başarısız", description: updateUserError.message, variant: "destructive" });
            setFormLoading(false); 
            return;
        }

        if (editingUser.company_id !== formData.company_id) {
            const { error: companyUserError } = await supabase
              .from('company_users')
              .update({ company_id: formData.company_id })
              .eq('user_id', editingUser.id);
            if (companyUserError) {
               toast({ title: "Kurum Güncelleme Başarısız", description: companyUserError.message, variant: "destructive" });
               setFormLoading(false); 
               return;
            }
        }
        await logActivity({
          action: 'UPDATE',
          resource: 'Company User',
          details: `Updated user: ${formData.full_name} (${formData.email}) for company ID ${formData.company_id}`,
          user,
          companyId: formData.company_id
        });
        toast({ title: "Başarılı!", description: "Kullanıcı bilgileri güncellendi." });
    } else {
      let authUserId = null;
      try {
        const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
          email: formData.email,
          password: formData.password,
          email_confirm: true,
          user_metadata: { full_name: formData.full_name, role: 'company_admin' }
        });

        if (authError || !authData.user) {
          throw new Error(authError?.message || "Bilinmeyen kimlik doğrulama hatası.");
        }
        authUserId = authData.user.id;

        const { error: companyUserError } = await supabase
          .from('company_users')
          .insert({
            user_id: authUserId,
            company_id: formData.company_id, 
            role: 'company_admin'
          });

        if (companyUserError) {
          throw new Error(`Kurum kullanıcısı kaydı oluşturulamadı: ${companyUserError.message}`);
        }
        
        await logActivity({
          action: 'CREATE',
          resource: 'Company User',
          details: `Created user: ${formData.full_name} (${formData.email}) for company ID ${formData.company_id}`,
          user,
          companyId: formData.company_id
        });
        
        toast({ title: "Başarılı!", description: "Kurum kullanıcısı başarıyla oluşturuldu." });
      } catch (error) {
        if (authUserId) {
          await adminSupabase.auth.admin.deleteUser(authUserId);
        }
        toast({ title: "İşlem Başarısız", description: `Kullanıcı oluşturulamadı ve geri alındı: ${error.message}`, variant: "destructive" });
      }
    }
    setIsDialogOpen(false);
    setEditingUser(null);
    setFormData({ email: '', password: '', full_name: '', company_id: '' });
    fetchUsersAndCompanies();
    setFormLoading(false);
  };

  const handleDelete = async (targetUser) => {
    if(handleAdminFeatureClick()) return;
    if (!targetUser.auth_id) {
        toast({ title: "Silme Başarısız", description: "Bu kullanıcı için bir kimlik doğrulama kaydı bulunamadı.", variant: "destructive" });
        return;
    }

    if (!window.confirm(`${targetUser.full_name} adlı kullanıcıyı silmek istediğinizden emin misiniz?`)) return;

    const { error } = await adminSupabase.auth.admin.deleteUser(targetUser.auth_id);
    if (error && !error.message.includes('User not found')) {
      toast({ title: "Silme Başarısız", description: error.message, variant: "destructive" });
      return;
    } 
    
    await logActivity({
        action: 'DELETE',
        resource: 'Company User',
        details: `Deleted user: ${targetUser.full_name} (${targetUser.email})`,
        user,
        companyId: targetUser.company_id
    });

    toast({ title: "Başarılı!", description: "Kullanıcı ve ilişkili tüm verileri silindi." });
    fetchUsersAndCompanies();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Kurum Kullanıcı Yönetimi</h2>
        <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
          if (!isOpen) { setEditingUser(null); setFormData({ email: '', password: '', full_name: '', company_id: '' }); }
          setIsDialogOpen(isOpen);
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => handleAdminFeatureClick()} disabled={isAdminClientMissing}>
              <Plus className="w-4 h-4 mr-2" />
              Yeni Kullanıcı
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editingUser ? 'Kullanıcıyı Düzenle' : 'Yeni Kurum Kullanıcısı Ekle'}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Ad Soyad</Label>
                <Input id="full_name" value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} required disabled={formLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-posta</Label>
                <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required disabled={formLoading || !!editingUser} />
              </div>
              {!editingUser && (
                <div className="space-y-2">
                  <Label htmlFor="password">Şifre</Label>
                  <Input id="password" type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required={!editingUser} disabled={formLoading} minLength={6} />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="company_id">Kurum</Label>
                <select id="company_id" value={formData.company_id} onChange={(e) => setFormData({ ...formData, company_id: e.target.value })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required disabled={formLoading || companies.length === 0}>
                  <option value="" disabled>Kurum Seçin</option>
                  {companies.filter(c => c.id !== '00000000-0000-0000-0000-000000000001').map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <Button type="submit" className="w-full" disabled={formLoading}>
                {formLoading ? <Loader2 className="animate-spin" /> : (editingUser ? 'Güncelle' : 'Ekle')}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isAdminClientMissing && (
        <div className="mb-4 flex items-center gap-x-3 rounded-md border border-yellow-400 bg-yellow-50 p-3 text-sm text-yellow-800">
          <AlertTriangle className="h-5 w-5 text-yellow-500" />
          <span>Yönetici özellikleri devre dışı. Lütfen yönetici istemcisinin (admin client) doğru yapılandırıldığından emin olun.</span>
        </div>
      )}

      {loading ? <div className="flex justify-center p-10"><Loader2 className="animate-spin w-8 h-8" /></div> : (
        <div className="grid gap-4">
          {users.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900">{user.full_name}</h3>
                    <p className="text-sm text-gray-600">{user.email}</p>
                    <p className="text-sm text-gray-500 mt-1">Kurum: {user.company_name}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(user)} disabled={isAdminClientMissing}><Edit className="w-4 h-4" /></Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(user)} disabled={isAdminClientMissing || !user.auth_id}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            </motion.div>
          ))}
          {users.length === 0 && !loading && <p className="text-center text-gray-500 py-4">Henüz bir kurum kullanıcısı eklenmemiş.</p>}
        </div>
      )}
    </div>
  );
};

export default CompanyUserManagement;
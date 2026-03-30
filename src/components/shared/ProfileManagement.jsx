import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

const ProfileManagement = ({ closeDialog }) => {
  const { toast } = useToast();
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [employeeId, setEmployeeId] = useState(null);
  const [employeeLoading, setEmployeeLoading] = useState(true);
  const [employeeNotFound, setEmployeeNotFound] = useState(false);
  
  const [nameLoading, setNameLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    const fetchEmployeeId = async () => {
      if (user) {
        setEmployeeLoading(true);
        const { data, error } = await supabase
          .from('employees')
          .select('id')
          .eq('user_id', user.id);
        
        if (error) {
          console.error("Error fetching employee ID:", error);
          setEmployeeNotFound(true);
        } else if (data && data.length > 0) {
          setEmployeeId(data[0].id);
          setEmployeeNotFound(false);
        } else {
          setEmployeeNotFound(true);
        }
        setEmployeeLoading(false);
      }
    };
    fetchEmployeeId();
  }, [user]);

  const handleNameUpdate = async (e) => {
    e.preventDefault();
    if (!employeeId) {
        toast({ 
          title: "Hata!", 
          description: "Çalışan profili bulunamadı. Lütfen yöneticinizle iletişime geçin.", 
          variant: "destructive" 
        });
        return;
    }
    setNameLoading(true);
    
    const nameParts = fullName.trim().split(' ');
    const firstName = nameParts.slice(0, -1).join(' ');
    const lastName = nameParts.length > 1 ? nameParts.slice(-1)[0] : '';


    const { error: userError } = await supabase.auth.updateUser({
        data: { full_name: fullName }
    });

    const { error: employeeError } = await supabase
        .from('employees')
        .update({ first_name: firstName || ' ', last_name: lastName }) // handle case with only one name
        .eq('id', employeeId);

    if (userError || employeeError) {
        toast({ 
          title: "Hata!", 
          description: "İsim güncellenirken bir hata oluştu.", 
          variant: "destructive" 
        });
        console.error("Name update error:", userError || employeeError);
    } else {
        toast({ title: "Başarılı!", description: "Adınız başarıyla güncellendi." });
        if(closeDialog) closeDialog();
    }
    setNameLoading(false);
  };
  
  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({ title: "Hata!", description: "Şifreler eşleşmiyor.", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Hata!", description: "Şifre en az 6 karakter olmalıdır.", variant: "destructive" });
      return;
    }

    setPasswordLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
        toast({ 
          title: "Hata!", 
          description: "Şifre güncellenirken bir hata oluştu.", 
          variant: "destructive" 
        });
    } else {
        toast({ title: "Başarılı!", description: "Şifreniz başarıyla güncellendi." });
        setPassword('');
        setConfirmPassword('');
        if(closeDialog) closeDialog();
    }
    setPasswordLoading(false);
  };

  if (employeeLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-3 text-gray-600">Profil bilgileri yükleniyor...</span>
      </div>
    );
  }

  if (employeeNotFound) {
    return (
      <div className="space-y-6">
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Çalışan Profili Bulunamadı</h3>
              <p className="mt-2 text-sm text-yellow-700">
                Hesabınıza bağlı bir çalışan kaydı bulunamadı. Ad soyad güncelleme özelliği kullanılamıyor.
              </p>
              <p className="mt-2 text-sm text-yellow-700">
                Lütfen sistem yöneticinizle iletişime geçin.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handlePasswordUpdate} className="space-y-4">
          <h3 className="text-lg font-medium text-gray-800 border-b pb-2">Şifre Değiştir</h3>
          <p className="text-sm text-gray-600">Şifre değiştirme özelliği kullanılabilir durumda.</p>
          <div className="space-y-2">
            <Label htmlFor="password">Yeni Şifre</Label>
            <Input 
              id="password" 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 6 karakter"
              disabled={passwordLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Yeni Şifre Tekrar</Label>
            <Input 
              id="confirmPassword" 
              type="password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={passwordLoading}
            />
          </div>
          <Button type="submit" variant="secondary" disabled={passwordLoading || !password}>
            {passwordLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Şifreyi Güncelle
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleNameUpdate} className="space-y-4">
        <h3 className="text-lg font-medium text-gray-800 border-b pb-2">Kişisel Bilgiler</h3>
        <div className="space-y-2">
          <Label htmlFor="fullName">Ad Soyad</Label>
          <Input 
            id="fullName" 
            value={fullName} 
            onChange={(e) => setFullName(e.target.value)} 
            disabled={nameLoading}
          />
        </div>
        <Button type="submit" disabled={nameLoading || fullName === (user?.user_metadata?.full_name || '')}>
          {nameLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          İsmi Güncelle
        </Button>
      </form>
      
      <form onSubmit={handlePasswordUpdate} className="space-y-4">
        <h3 className="text-lg font-medium text-gray-800 border-b pb-2">Şifre Değiştir</h3>
        <div className="space-y-2">
          <Label htmlFor="password">Yeni Şifre</Label>
          <Input 
            id="password" 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="En az 6 karakter"
            disabled={passwordLoading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Yeni Şifre Tekrar</Label>
          <Input 
            id="confirmPassword" 
            type="password" 
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={passwordLoading}
          />
        </div>
        <Button type="submit" variant="secondary" disabled={passwordLoading || !password}>
          {passwordLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Şifreyi Güncelle
        </Button>
      </form>
    </div>
  );
};

export default ProfileManagement;
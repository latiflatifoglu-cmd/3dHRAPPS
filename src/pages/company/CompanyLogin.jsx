import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Building2, ArrowLeft, Loader2, KeyRound } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";

const CompanyLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signIn, sendPasswordResetEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(email, password);
    if (!error) {
      toast({ title: "Giriş Başarılı!", description: "Yönlendiriliyorsunuz..." });
      // The redirection will be handled by the router in App.jsx
    }
    // Error toast is handled within the signIn function
    setLoading(false);
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) {
      toast({
        title: "E-posta Gerekli",
        description: "Lütfen şifre sıfırlama linki için e-posta adresinizi girin.",
        variant: "destructive",
      });
      return;
    }
    setResetLoading(true);
    await sendPasswordResetEmail(resetEmail);
    setResetLoading(false);
    setIsDialogOpen(false);
    setResetEmail('');
  };

  return (
    <>
      <Helmet>
        <title>Kurum Girişi - 3dHR Platform</title>
        <meta name="description" content="3dHR Platform kurum paneli girişi" />
      </Helmet>

      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="absolute top-4 left-4 text-gray-700 hover:bg-gray-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Ana Sayfa
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                <Building2 className="w-8 h-8 text-white" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-center mb-2 text-gray-900">Kurum Girişi</h1>
            <p className="text-center text-gray-600 mb-8">Kurum yönetim paneline hoş geldiniz</p>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">E-posta</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="kurum@example.com"
                  required
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Şifre</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={loading}
                />
              </div>
              
              <div className="text-right text-sm">
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="link" className="p-0 h-auto text-emerald-600 hover:text-emerald-700">
                      Şifrenizi mi unuttunuz?
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Şifre Sıfırlama</DialogTitle>
                      <DialogDescription>
                        Şifrenizi sıfırlamak için kayıtlı e-posta adresinizi girin. Size bir sıfırlama bağlantısı göndereceğiz.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="reset-email">E-posta</Label>
                        <Input
                          id="reset-email"
                          type="email"
                          placeholder="kurum@example.com"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          disabled={resetLoading}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={resetLoading}>İptal</Button>
                      <Button onClick={handlePasswordReset} disabled={resetLoading}>
                        {resetLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}
                        Sıfırlama Linki Gönder
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-md hover:shadow-lg transition-all"
                disabled={loading}
              >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
              </Button>
            </form>
          </div>
        </motion.div>
        <p className="text-center text-sm text-gray-500 mt-auto pt-6 mb-4">
          &copy; {new Date().getFullYear()} 3dHR Platformu. Tüm hakları saklıdır.
        </p>
      </div>
    </>
  );
};

export default CompanyLogin;
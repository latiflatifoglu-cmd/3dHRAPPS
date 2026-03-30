import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Users, ArrowLeft, Loader2 } from 'lucide-react'; // Removed Database import as it's no longer used
import { useAuth } from '@/contexts/SupabaseAuthContext';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(email, password);
    if (!error) {
      toast({
        title: "Giriş Başarılı!",
        description: "Yönetim paneline yönlendiriliyorsunuz...",
      });
      // The redirect will be handled by the App.jsx logic
    } else {
        if (error.message === 'Email not confirmed') {
             toast({
                title: "E-posta Onaylanmamış!",
                description: (
                    <div>
                        <p>Kullanıcının e-postası onaylanmamış görünüyor.</p>
                        <p className="font-bold mt-2">Çözüm:</p>
                        <p>Supabase projenizde "Authentication" &gt; "Users" bölümüne gidin ve <span className="font-mono">{email}</span> kullanıcısının e-postasını manuel olarak onaylayın.</p>
                    </div>
                ),
                variant: "destructive",
                duration: 10000,
            });
        } else {
            toast({
                title: "Giriş Hatası",
                description: "E-posta veya şifre hatalı.",
                variant: "destructive",
            });
        }
    }
    setLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>Admin Girişi - 3dHR Platform</title>
        <meta name="description" content="3dHR Platform admin paneli girişi" />
      </Helmet>

      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="absolute top-4 left-4 text-gray-700 hover:bg-gray-200"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Ana Sayfa
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-sky-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                <Users className="w-8 h-8 text-white" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-center mb-2 text-gray-900">Admin Girişi</h1>
            <p className="text-center text-gray-600 mb-8">Yönetim paneline hoş geldiniz</p>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">E-posta</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-posta adresiniz" // Removed placeholder email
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
                  placeholder="Şifreniz" // Removed placeholder password
                  required
                  disabled={loading}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 shadow-md hover:shadow-lg transition-all"
                disabled={loading}
              >
                {loading ? <Loader2 className="animate-spin mr-2" /> : null}
                {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
              </Button>
            </form>
            {/* Removed the demo data setup link */}
          </div>
        </motion.div>
        <p className="text-center text-sm text-gray-500 mt-auto pt-6 mb-4">
          &copy; {new Date().getFullYear()} 3dHR Platformu. Tüm hakları saklıdır.
        </p>
      </div>
    </>
  );
};

export default AdminLogin;
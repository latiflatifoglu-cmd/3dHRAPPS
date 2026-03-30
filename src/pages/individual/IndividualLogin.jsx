import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Mail, KeyRound, ArrowLeft, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const IndividualLogin = () => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();
    const navigate = useNavigate();
    const { signIn, signUp } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        const { error } = await signIn(email, password);
        if (error) {
             toast({ title: 'Giriş Hatası', description: error.message || 'E-posta veya şifre yanlış', variant: 'destructive' });
        }
        // No need for success toast or navigation here, App.jsx handles it.
        setLoading(false);
    };

    const handleSignUp = async (e) => {
        e.preventDefault();
        if (password.length < 6) {
            toast({
                title: 'Şifre Çok Kısa',
                description: 'Şifreniz en az 6 karakter olmalıdır.',
                variant: 'destructive',
            });
            return;
        }
        setLoading(true);
        const { data, error } = await signUp(email, password, {
            data: { 
                full_name: fullName,
                role: 'employee' // Assign 'employee' role on signup
            }
        });

        if (error) {
            toast({ title: 'Kayıt Hatası', description: error.message, variant: 'destructive' });
            setLoading(false);
        } else if (data.user) {
            toast({ title: 'Kayıt Başarılı!', description: 'Hesabınız oluşturuldu. Şimdi giriş yapabilirsiniz.' });
            setIsLoginView(true); // Switch to login view after successful registration
            setLoading(false);
            // Optionally, auto-login the user
            // await signIn(email, password);
        }
    };

    const variants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
    };

    return (
        <>
            <Helmet>
                <title>{isLoginView ? 'Bireysel Giriş' : 'Bireysel Kayıt'} - 3dHR Platformu</title>
                <meta name="description" content="Bireysel kullanıcılar için giriş ve kayıt ekranı." />
            </Helmet>
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
                <Button
                  variant="ghost"
                  onClick={() => navigate('/')}
                  className="absolute top-4 left-4 text-gray-700 hover:bg-gray-200"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Ana Sayfa
                </Button>
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={variants}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-6"
                >
                    <div className="text-center">
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-500 to-teal-500 bg-clip-text text-transparent">
                            {isLoginView ? 'Bireysel Giriş' : 'Bireysel Kayıt'}
                        </h1>
                        <p className="text-gray-500 mt-2">
                            {isLoginView ? 'Hesabınıza giriş yapın.' : 'Yeni bir hesap oluşturun.'}
                        </p>
                    </div>

                    <form onSubmit={isLoginView ? handleLogin : handleSignUp} className="space-y-4">
                        {!isLoginView && (
                             <div className="relative">
                                <Label htmlFor="fullName">Ad Soyad</Label>
                                <User className="absolute left-3 top-9 h-5 w-5 text-gray-400" />
                                <Input
                                    id="fullName"
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    required
                                    placeholder="Adınız ve Soyadınız"
                                    className="pl-10"
                                />
                            </div>
                        )}
                        <div className="relative">
                             <Label htmlFor="email">E-posta</Label>
                            <Mail className="absolute left-3 top-9 h-5 w-5 text-gray-400" />
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="ornek@email.com"
                                className="pl-10"
                            />
                        </div>
                        <div className="relative">
                             <Label htmlFor="password">Şifre</Label>
                            <KeyRound className="absolute left-3 top-9 h-5 w-5 text-gray-400" />
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                                className="pl-10"
                                minLength="6"
                            />
                        </div>

                        <Button type="submit" className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:opacity-90 transition-opacity" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin" /> : (isLoginView ? 'Giriş Yap' : 'Kayıt Ol')}
                        </Button>
                    </form>

                    <div className="text-center">
                        <button onClick={() => setIsLoginView(!isLoginView)} className="text-sm text-cyan-600 hover:underline">
                            {isLoginView ? 'Hesabınız yok mu? Kayıt olun.' : 'Zaten bir hesabınız var mı? Giriş yapın.'}
                        </button>
                    </div>
                </motion.div>
                <p className="text-center text-sm text-gray-500 mt-auto pt-6 mb-4">
                  &copy; {new Date().getFullYear()} 3dHR Platformu. Tüm hakları saklıdır.
                </p>
            </div>
        </>
    );
};

export default IndividualLogin;
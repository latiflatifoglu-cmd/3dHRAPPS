import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { LogIn, KeyRound, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const ParticipantLogin = () => {
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { toast } = useToast();

    const handleLoginSuccess = (validatedToken) => {
        console.log('[ParticipantLogin] INFO: Login successful. Handling success state.');
        
        try {
            localStorage.setItem('participantToken', validatedToken);
            console.log('[ParticipantLogin] INFO: Token successfully saved to localStorage.');
        } catch (error) {
            console.error('[ParticipantLogin] ERROR: Failed to save token to localStorage.', error);
            toast({
                variant: "destructive",
                title: "Oturum Hatası",
                description: "Oturumunuz kaydedilemedi. Lütfen tarayıcı ayarlarınızı kontrol edin.",
            });
            setLoading(false);
            return;
        }

        toast({
            title: "Giriş Başarılı",
            description: "Uygulama paneline yönlendiriliyorsunuz...",
        });

        console.log('[ParticipantLogin] INFO: Redirecting to /participant/dashboard.');
        navigate('/participant/dashboard');
    };

    const handleLogin = (e) => {
        e.preventDefault();
        setLoading(true);

        const trimmedToken = token.trim();

        if (!trimmedToken) {
            toast({
                variant: "destructive",
                title: "Hata",
                description: "Lütfen size verilen uygulama kodunu girin.",
            });
            setLoading(false);
            return;
        }

        console.log(`[ParticipantLogin] INFO: Attempting login with token: "${trimmedToken}"`);

        // In a real scenario, you might validate the token with an API call here.
        // For this flow, we'll assume the token is valid if it's not empty
        // and proceed directly to the success handler.
        setTimeout(() => {
            handleLoginSuccess(trimmedToken);
        }, 500); // Simulate network latency
    };

    return (
        <>
            <Helmet>
                <title>Katılımcı Girişi - 3dHR Platform</title>
                <meta name="description" content="Uygulamalara erişmek için token ile giriş yapın." />
            </Helmet>
            <div className="min-h-screen bg-gradient-to-br from-lime-50 to-green-100 flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md"
                >
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <div className="text-center mb-8">
                            <div className="inline-block bg-gradient-to-r from-lime-500 to-green-500 p-3 rounded-full mb-4">
                               <KeyRound className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold text-gray-800">Katılımcı Girişi</h1>
                            <p className="text-gray-500 mt-2">Size verilen uygulama kodunu girerek devam edin.</p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-6">
                            <div className="space-y-2">
                                <label htmlFor="token" className="text-sm font-medium text-gray-700">Uygulama Kodu</label>
                                <Input
                                    id="token"
                                    type="text"
                                    placeholder="Uygulama kodunu girin"
                                    value={token}
                                    onChange={(e) => setToken(e.target.value)}
                                    disabled={loading}
                                    className="h-12 text-center text-lg"
                                />
                            </div>

                            <Button type="submit" className="w-full h-12 text-lg bg-gradient-to-r from-lime-500 to-green-500 hover:from-lime-600 hover:to-green-600" disabled={loading}>
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Doğrulanıyor...
                                    </>
                                ) : (
                                    <>
                                        Giriş Yap
                                        <LogIn className="ml-2 h-5 w-5" />
                                    </>
                                )}
                            </Button>
                        </form>
                    </div>
                     <p className="text-center text-sm text-gray-500 mt-6">
                        &copy; {new Date().getFullYear()} 3dHR Platformu. Tüm hakları saklıdır.
                    </p>
                </motion.div>
            </div>
        </>
    );
};

export default ParticipantLogin;
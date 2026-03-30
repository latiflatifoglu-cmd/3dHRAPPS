import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Power, FileText, ShoppingCart, RefreshCw, FileSearch } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

const IndividualDashboard = () => {
    const { toast } = useToast();
    const location = useLocation();
    const { user, signOut } = useAuth();
    const [loading, setLoading] = useState(true);
    const [availableSurveys, setAvailableSurveys] = useState([]);
    const [purchasedSurveys, setPurchasedSurveys] = useState([]);
    const [completedSurveys, setCompletedSurveys] = useState([]);
    const [activeTab, setActiveTab] = useState('available');

    const handleSignOut = async () => {
        await signOut({ redirectTo: '/individual/login' });
        toast({ title: 'Çıkış Başarılı', description: 'Oturumunuz sonlandırıldı.' });
    };

    const fetchAllData = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            // Fetch all products
            const { data: products, error: productsError } = await supabase
                .from('products')
                .select('*');
            if (productsError) throw productsError;

            // Fetch user's purchases
            const { data: purchases, error: purchasesError } = await supabase
                .from('purchases')
                .select('*, products(*)')
                .eq('user_id', user.id);
            if (purchasesError) throw purchasesError;

            const purchasedProductIds = new Set(purchases.map(p => p.product_id));

            // Filter available surveys
            setAvailableSurveys(products.filter(p => !purchasedProductIds.has(p.id)));

            // Separate purchased and completed surveys
            const purchased = [];
            const completed = [];
            purchases.forEach(p => {
                if (p.status === 'completed') {
                    completed.push({ ...p, survey: p.products });
                } else {
                    purchased.push({ ...p, survey: p.products });
                }
            });
            setPurchasedSurveys(purchased);
            setCompletedSurveys(completed);

        } catch (error) {
            toast({
                title: 'Veri Yüklenemedi',
                description: 'Veriler yüklenirken bir hata oluştu: ' + error.message,
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    }, [user, toast]);

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    useEffect(() => {
        if(location.state?.paymentSuccess) {
            toast({ title: 'Ödeme Başarılı!', description: 'Uygulama hesabınıza eklendi.' });
            setActiveTab('purchased');
            // We might need to refetch data here as well
            fetchAllData();
        }
    }, [location.state, toast, fetchAllData]);

    const handlePurchase = (survey) => {
        toast({ title: "🚧 Özellik Uygulanmadı", description: "Bu özellik henüz uygulanmadı—ama endişelenmeyin! Bir sonraki komutunuzda isteyebilirsiniz! 🚀" });
    };
    
    const handleStartSurvey = (purchase) => {
        toast({ title: "🚧 Özellik Uygulanmadı", description: "Bu özellik henüz uygulanmadı—ama endişelenmeyin! Bir sonraki komutunuzda isteyebilirsiniz! 🚀" });
    };
    
    const handleViewReport = async (purchase) => {
        toast({ title: "🚧 Özellik Uygulanmadı", description: "Bu özellik henüz uygulanmadı—ama endişelenmeyin! Bir sonraki komutunuzda isteyebilirsiniz! 🚀" });
    };

    return (
        <>
            <Helmet><title>Bireysel Panel - 3dHR Platformu</title></Helmet>
            <div className="min-h-screen bg-gray-100 flex flex-col">
                <header className="bg-white shadow-sm">
                    <div className="px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                         <h1 className="text-2xl font-bold text-gray-800">Bireysel Panel</h1>
                        <div className="flex items-center space-x-4">
                            <span className="text-gray-600 hidden sm:inline">{user?.email}</span>
                            <Button variant="ghost" size="icon" onClick={fetchAllData} title="Yenile"><RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} /></Button>
                            <Button variant="ghost" size="icon" onClick={handleSignOut} title="Çıkış Yap"><Power className="w-5 h-5 text-red-500" /></Button>
                        </div>
                    </div>
                </header>

                <main className="px-4 sm:px-6 lg:px-8 py-8 flex-grow">
                    <div className="border-b border-gray-200 mb-6">
                        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                            <button onClick={() => setActiveTab('available')} className={`${activeTab === 'available' ? 'border-cyan-500 text-cyan-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>Satın Alınabilir Uygulamalar</button>
                            <button onClick={() => setActiveTab('purchased')} className={`${activeTab === 'purchased' ? 'border-cyan-500 text-cyan-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>Satın Alınanlar</button>
                             <button onClick={() => setActiveTab('completed')} className={`${activeTab === 'completed' ? 'border-cyan-500 text-cyan-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>Tamamlananlar ve Raporlar</button>
                        </nav>
                    </div>

                    {loading ? (<div className="flex justify-center items-center py-20"><Loader2 className="w-12 h-12 animate-spin text-cyan-500" /></div>) : (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={activeTab}>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {activeTab === 'available' && availableSurveys.map(survey => <SurveyCard key={survey.id} survey={{...survey, title: survey.name}} onAction={() => handlePurchase(survey)} actionText={`${survey.price} TL - Satın Al`} ActionIcon={ShoppingCart} />)}
                                {activeTab === 'purchased' && purchasedSurveys.map(p => <SurveyCard key={p.id} survey={{...p.survey, title: p.survey.name}} onAction={() => handleStartSurvey(p)} actionText="Uygulamayı Başlat" ActionIcon={FileText} />)}
                                {activeTab === 'completed' && completedSurveys.map(p => <SurveyCard key={p.id} survey={{...p.survey, title: p.survey.name}} onAction={() => handleViewReport(p)} actionText="Raporu Görüntüle" ActionIcon={FileSearch} />)}
                            </div>
                             {activeTab === 'available' && availableSurveys.length === 0 && <EmptyState text="Satın alınabilir yeni bir uygulama bulunmuyor veya mevcut uygulamaları zaten satın aldınız." />}
                             {activeTab === 'purchased' && purchasedSurveys.length === 0 && <EmptyState text="Henüz satın aldığınız ve başlamadığınız bir uygulama yok." />}
                             {activeTab === 'completed' && completedSurveys.length === 0 && <EmptyState text="Henüz tamamladığınız bir uygulama yok." />}
                        </motion.div>
                    )}
                </main>
                <p className="text-center text-sm text-gray-500 mt-6 mb-4">&copy; {new Date().getFullYear()} 3dHR Platformu. Tüm hakları saklıdır.</p>
            </div>
        </>
    );
};

const SurveyCard = ({ survey, onAction, actionText, ActionIcon }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col">
        <div className="p-6 flex-grow">
            <h3 className="text-xl font-bold text-gray-800 mb-2">{survey.title}</h3>
            <p className="text-gray-600 text-sm mb-4">{survey.description || 'Bu uygulama için açıklama bulunmamaktadır.'}</p>
        </div>
        <div className="px-6 pb-6 mt-auto">
             <Button onClick={onAction} className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:opacity-90 transition-opacity text-white">
                <ActionIcon className="w-4 h-4 mr-2" />{actionText}
            </Button>
        </div>
    </motion.div>
);
const EmptyState = ({ text }) => (<div className="text-center py-20 col-span-full"><p className="text-gray-500">{text}</p></div>);

export default IndividualDashboard;
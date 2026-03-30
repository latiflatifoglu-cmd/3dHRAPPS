import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Helmet } from 'react-helmet';

const PaymentSuccess = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [status, setStatus] = useState('processing'); // processing, success, error
    const [surveyTitle, setSurveyTitle] = useState('');

    useEffect(() => {
        const title = localStorage.getItem('pending_purchase_survey_title');
        
        if (title) {
            setSurveyTitle(title);
            setStatus('success');
        } else {
             toast({
                title: 'Hata',
                description: 'Ödeme bilgisi bulunamadı.',
                variant: 'destructive',
            });
            setStatus('error');
        }

        // Clean up local storage
        localStorage.removeItem('pending_purchase_survey_id');
        localStorage.removeItem('pending_purchase_survey_title');
        
    }, [toast]);
    
    return (
        <>
        <Helmet>
            <title>Ödeme Durumu - 3dHR Platformu</title>
        </Helmet>
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                {status === 'processing' && (
                    <>
                        <Loader2 className="w-16 h-16 text-cyan-500 mx-auto animate-spin" />
                        <h1 className="text-2xl font-bold text-gray-800 mt-6">Ödeme İşleniyor...</h1>
                        <p className="text-gray-600 mt-2">Lütfen bekleyin, satın alımınız doğrulanıyor.</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                        <h1 className="text-2xl font-bold text-gray-800 mt-6">Ödeme Başarılı!</h1>
                        <p className="text-gray-600 mt-2"><span className="font-semibold">{surveyTitle}</span> uygulaması başarıyla satın alındı ve hesabınıza eklendi.</p>
                         <Button 
                            onClick={() => navigate('/individual/dashboard', { state: { paymentSuccess: true } })}
                            className="mt-8 w-full bg-gradient-to-r from-cyan-500 to-teal-500"
                        >
                            Panele Git
                        </Button>
                    </>
                )}

                {status === 'error' && (
                     <>
                        <AlertTriangle className="w-16 h-16 text-red-500 mx-auto" />
                        <h1 className="text-2xl font-bold text-gray-800 mt-6">Bir Hata Oluştu</h1>
                        <p className="text-gray-600 mt-2">Ödeme işlemi sırasında bir sorunla karşılaşıldı. Lütfen tekrar deneyin veya destek ile iletişime geçin.</p>
                         <Button 
                            onClick={() => navigate('/individual/dashboard')}
                            className="mt-8 w-full bg-gradient-to-r from-red-500 to-pink-500"
                        >
                           Panele Geri Dön
                        </Button>
                    </>
                )}
            </div>
        </div>
        </>
    );
};

export default PaymentSuccess;
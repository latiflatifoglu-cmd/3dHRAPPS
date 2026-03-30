import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Users, Building2, UserCheck, BarChart3, Shield, Zap, User } from 'lucide-react';
const LandingPage = () => {
  const navigate = useNavigate();
  const features = [{
    icon: Shield,
    title: 'Güvenli Platform',
    desc: 'Token bazlı güvenlik sistemi'
  }, {
    icon: BarChart3,
    title: 'Detaylı Raporlama',
    desc: 'Anlık veri analizi ve raporlar'
  }, {
    icon: Zap,
    title: 'Hızlı & Kolay',
    desc: 'Kullanıcı dostu arayüz'
  }];
  return <>
      <Helmet>
        <title>3dHR Uygulama Platformu - Online Anket Sistemi</title>
        <meta name="description" content="Kurumsal anket yönetimi için profesyonel platform. Admin, kurum ve katılımcı modülleri ile tam entegre çözüm." />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <motion.div initial={{
              opacity: 0,
              x: -20
            }} animate={{
              opacity: 1,
              x: 0
            }} className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">3d</span>
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                  HR
                </span>
              </motion.div>
              <div className="flex items-center space-x-2">
                <Button onClick={() => navigate('/admin/login')} size="sm" className="bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600">
                  Admin Girişi
                </Button>
                <Button onClick={() => navigate('/company/login')} size="sm" className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                  Kurum Girişi
                </Button>
                <Button onClick={() => navigate('/participant/login')} size="sm" className="bg-gradient-to-r from-lime-500 to-green-500 hover:from-lime-600 hover:to-green-600">
                  Katılımcı Girişi
                </Button>
              </div>
            </div>
          </div>
        </nav>

        <section className="px-4 sm:px-6 lg:px-8 py-20 relative flex-grow">
          {/* Background image for professional touch */}
          <div className="absolute inset-0 z-0 opacity-10">
            <img className="w-full h-full object-cover" alt="Professional office background with people collaborating" src="https://images.unsplash.com/photo-1637622124152-33adfabcc923" />
          </div>

          <motion.div initial={{
          opacity: 0,
          y: 20
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          duration: 0.6
        }} className="text-center mb-16 relative z-10 max-w-7xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-700 via-teal-600 to-green-700 bg-clip-text text-transparent">3dPI Online Platformu</h1>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto mb-12">Kurumsal test, envanter ve anket uygulamalarınızı profesyonelce yönetebilirsiniz.</p>

            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-16">
              {features.map((feature, index) => <motion.div key={index} initial={{
              opacity: 0,
              y: 20
            }} animate={{
              opacity: 1,
              y: 0
            }} transition={{
              delay: index * 0.1
            }} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
                  <feature.icon className="w-12 h-12 text-teal-600 mb-4 mx-auto" />
                  <h3 className="font-semibold text-lg mb-2 text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.desc}</p>
                </motion.div>)}
            </div>
          </motion.div>

          {/* Individual Module - Larger and separate */}
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: 0.2
        }} className="mb-12 max-w-4xl mx-auto relative z-10"> {/* Changed max-w-2xl to max-w-4xl */}
            <div className="bg-white rounded-2xl p-10 shadow-2xl hover:shadow-3xl transition-all hover:-translate-y-2 transform relative overflow-hidden group border border-gray-100">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-green-100 opacity-20 rounded-2xl group-hover:opacity-30 transition-opacity z-0"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center shadow-lg">
                    <User className="w-10 h-10 text-white" />
                  </div>
                </div>
                <h2 className="text-3xl font-extrabold mb-3 text-center bg-gradient-to-r from-blue-700 to-green-700 bg-clip-text text-transparent">Bireysel Uygulama Modülü</h2>
                <p className="text-gray-700 text-lg text-center mb-8">Kişilik profilinizi, potansiyel alanlarınızı öğrenin. Kendi gelişim yolculuğunuza çıkın. Bunun için hemen kayıt olun, 5 dakika içinde uygulamayı tamamlayın ve hemen raporunuzu görüntüleyin.</p>
                <Button onClick={() => navigate('/individual/login')} className="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-lg py-3 rounded-xl shadow-md hover:shadow-lg transition-all">
                  Bireysel Giriş Yapın
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Other Modules - Removed from here as they are now in the nav */}
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: 0.3
        }} className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto relative z-10 hidden">
            {/* These buttons are now in the nav bar */}
          </motion.div>
        </section>
        <p className="text-center text-sm text-gray-500 mt-6 mb-4">
          &copy; {new Date().getFullYear()} 3dHR Platformu. Tüm hakları saklıdır.
        </p>
      </div>
    </>;
};
export default LandingPage;
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, TrendingUp, Tag, Calendar, Loader2, Package, History, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const mockPurchasedPackages = [
    { id: 1, package_name: 'Q3 Alımı', token_count: 50, price: 5000, start_date: '2025-07-01', end_date: '2025-09-30' },
    { id: 2, package_name: 'Yıllık Anlaşma', token_count: 200, price: 18000, start_date: '2025-01-01', end_date: '2025-12-31' },
];

const CompanyPricing = () => {
  const { toast } = useToast();
  const [loading] = useState(false);
  const [purchasedPackages] = useState(mockPurchasedPackages);

  const standardPackages = [
    { name: 'Başlangıç Paketi', tokens: 100, price: '10,000', link: 'https://iyzi.link/AKWbgQ' },
    { name: 'Gelişmiş Paket', tokens: 500, price: '35,000', link: 'https://iyzi.link/AKWbgg' },
    { name: 'Profesyonel Paket', tokens: 1000, price: '50,000', link: 'https://iyzi.link/AKWbhA' },
  ];

  const handleUpgrade = () => {
    toast({
      title: "🚀 İletişime Geçin",
      description: "Size özel paket teklifleri için lütfen yöneticinizle iletişime geçin.",
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-gray-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
       <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center"><Package className="mr-3 w-6 h-6 text-blue-600" />Standart Paketler</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {standardPackages.map((pkg, index) => (
            <a 
              key={index}
              href={pkg.link} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="group block border-2 border-gray-200 rounded-xl p-6 hover:border-blue-500 hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center group-hover:text-blue-600 transition-colors">
                {pkg.name}
                <ExternalLink className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h3>
              <p className="text-gray-600 mb-4">{pkg.tokens} Giriş Kodu</p>
              <p className="text-3xl font-bold text-blue-600">₺{pkg.price}</p>
            </a>
          ))}
        </div>
         <div className="mt-6 text-center">
             <Button onClick={handleUpgrade} variant="outline">
                <TrendingUp className="w-4 h-4 mr-2" />
                Size Özel Paket Teklifi Alın
            </Button>
         </div>
      </motion.div>

       {purchasedPackages.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center"><History className="mr-3 w-6 h-6 text-purple-600" />Satın Alınmış Paketler</h2>
            <div className="space-y-4">
            {purchasedPackages.map(pkg => (
              <motion.div key={pkg.id} layout className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 bg-gray-50 rounded-lg border">
                <div>
                  <p className="font-bold text-lg text-gray-800">{pkg.package_name}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 mt-2">
                    <span className="flex items-center"><CreditCard className="w-4 h-4 mr-1"/> ₺{pkg.price}</span>
                    <span className="flex items-center"><Tag className="w-4 h-4 mr-1"/> {pkg.token_count} Giriş Kodu</span>
                    <span className="flex items-center"><Calendar className="w-4 h-4 mr-1"/> {new Date(pkg.start_date).toLocaleDateString()} - {new Date(pkg.end_date).toLocaleDateString()}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
       )}
    </div>
  );
};

export default CompanyPricing;
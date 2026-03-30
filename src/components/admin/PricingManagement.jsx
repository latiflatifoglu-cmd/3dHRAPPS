import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Tag, Calendar, Plus, Save, Trash2, Loader2, Package, Building, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from '@/lib/customSupabaseClient';


const PricingManagement = () => {
  const { toast } = useToast();
  const [companies, setCompanies] = useState([]);
  const [customPackages, setCustomPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newPackage, setNewPackage] = useState({
    company_id: '',
    package_name: '',
    price: '',
    token_count: '',
    start_date: '',
    end_date: '',
  });
  
  const fetchPricingData = async () => {
      setLoading(true);
      const companiesPromise = supabase.from('companies').select('id, name');
      // This is a placeholder as there's no custom packages table.
      // In a real scenario, you'd fetch from a `custom_packages` table.
      const customPackagesPromise = Promise.resolve({ data: [], error: null });

      const [
          { data: companiesData, error: companiesError },
          { data: customPackagesData, error: customPackagesError }
      ] = await Promise.all([companiesPromise, customPackagesPromise]);
      
      if (companiesError) toast({ title: "Hata", description: "Kurumlar getirilemedi.", variant: 'destructive'});
      else setCompanies(companiesData || []);

      if (customPackagesError) toast({ title: "Hata", description: "Özel paketler getirilemedi.", variant: 'destructive'});
      else setCustomPackages(customPackagesData || []);

      setLoading(false);
  }

  useEffect(() => {
    fetchPricingData();
  }, []);

  const standardPackages = [
    { name: 'Başlangıç Paketi', tokens: 100, price: '10,000', link: 'https://iyzi.link/AKWbgQ' },
    { name: 'Gelişmiş Paket', tokens: 500, price: '35,000', link: 'https://iyzi.link/AKWbgg' },
    { name: 'Profesyonel Paket', tokens: 1000, price: '50,000', link: 'https://iyzi.link/AKWbhA' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPackage(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value) => {
    setNewPackage(prev => ({ ...prev, company_id: value }));
  };

  const handleCreatePackage = (e) => {
    e.preventDefault();
    if (!newPackage.company_id || !newPackage.package_name || !newPackage.price || !newPackage.token_count || !newPackage.start_date || !newPackage.end_date) {
      toast({ title: "Eksik Bilgi", description: "Lütfen tüm alanları doldurun.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    // In a real scenario, you would insert this into a 'custom_packages' table.
    toast({ title: "🚧 Özellik Uygulanmadı", description: "Özel paket oluşturma henüz tam olarak entegre edilmedi." });
    setIsSubmitting(false);
  };
  
  const handleDeletePackage = (packageId) => {
    toast({ title: "🚧 Özellik Uygulanmadı", description: "Özel paket silme henüz entegre edilmedi." });
  };

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center"><Package className="mr-3 w-6 h-6 text-blue-600" />Standart Giriş Kodu Paketleri</h2>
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
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center"><Building className="mr-3 w-6 h-6 text-purple-600" />Kuruma Özel Paket Yönetimi</h2>
        
        <form onSubmit={handleCreatePackage} className="grid grid-cols-1 md:grid-cols-3 gap-6 border-b pb-6 mb-6">
          <div>
            <Label htmlFor="company_id">Kurum</Label>
            <Select onValueChange={handleSelectChange} value={newPackage.company_id}>
              <SelectTrigger>
                <SelectValue placeholder="Kurum seçin..." />
              </SelectTrigger>
              <SelectContent>
                {companies.map(company => (
                  <SelectItem key={company.id} value={String(company.id)}>{company.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="package_name">Paket Adı</Label>
            <Input id="package_name" name="package_name" value={newPackage.package_name} onChange={handleInputChange} placeholder="Örn: Yıllık Anlaşma" />
          </div>
          <div>
            <Label htmlFor="price">Fiyat (₺)</Label>
            <Input id="price" name="price" type="number" value={newPackage.price} onChange={handleInputChange} placeholder="Örn: 15000" />
          </div>
          <div>
            <Label htmlFor="token_count">Giriş Kodu Sayısı</Label>
            <Input id="token_count" name="token_count" type="number" value={newPackage.token_count} onChange={handleInputChange} placeholder="Örn: 1000" />
          </div>
          <div>
            <Label htmlFor="start_date">Başlangıç Tarihi</Label>
            <Input id="start_date" name="start_date" type="date" value={newPackage.start_date} onChange={handleInputChange} />
          </div>
          <div>
            <Label htmlFor="end_date">Bitiş Tarihi</Label>
            <Input id="end_date" name="end_date" type="date" value={newPackage.end_date} onChange={handleInputChange} />
          </div>
          <div className="md:col-span-3 flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              Özel Paket Oluştur
            </Button>          </div>
        </form>

        <h3 className="text-xl font-bold text-gray-800 mb-4">Mevcut Özel Paketler</h3>
        {loading ? <div className="flex justify-center"><Loader2 className="w-8 h-8 animate-spin"/></div> : (
          <div className="space-y-4">
            {customPackages.map(pkg => (
              <motion.div key={pkg.id} layout className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                <div>
                  <p className="font-bold text-lg text-gray-800">{pkg.package_name} - <span className="text-blue-600">{pkg.companies.name}</span></p>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                    <span className="flex items-center"><DollarSign className="w-4 h-4 mr-1"/> ₺{pkg.price}</span>
                    <span className="flex items-center"><Tag className="w-4 h-4 mr-1"/> {pkg.token_count} Giriş Kodu</span>
                    <span className="flex items-center"><Calendar className="w-4 h-4 mr-1"/> {new Date(pkg.start_date).toLocaleDateString()} - {new Date(pkg.end_date).toLocaleDateString()}</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDeletePackage(pkg.id)}>
                  <Trash2 className="w-5 h-5 text-red-500" />
                </Button>
              </motion.div>
            ))}
             {customPackages.length === 0 && <p className="text-center text-gray-500 py-4">Henüz oluşturulmuş özel bir paket bulunmuyor.</p>}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default PricingManagement;
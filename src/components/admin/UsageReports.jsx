import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Users, Key, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import { adminSupabase } from '@/lib/adminSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const StatCard = ({ title, value, icon, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
    >
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm text-gray-600 mb-1">{title}</p>
                <p className="text-3xl font-bold text-gray-900">{value}</p>
            </div>
            {icon}
        </div>
    </motion.div>
);

const UsageReports = () => {
  const [stats, setStats] = useState({ totalSurveys: 0, totalParticipants: 0 });
  const [companyReports, setCompanyReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUsageData = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error: functionError } = await adminSupabase.functions.invoke('get-usage-stats');
            if (functionError) throw functionError;
            
            setStats(data.stats || { totalSurveys: 0, totalParticipants: 0 });
            setCompanyReports(data.companyReports || []);
            
        } catch (err) {
            setError('Rapor verileri yüklenirken bir hata oluştu.');
            toast({
                variant: 'destructive',
                title: 'Veri Yüklenemedi',
                description: err.message,
            });
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    fetchUsageData();
  }, [toast]);


  if (loading) {
    return (
      <div className="flex justify-center items-center h-80 bg-gray-50 rounded-lg">
        <Loader2 className="w-10 h-10 animate-spin text-gray-500" />
      </div>
    );
  }

  if (error) {
     return (
        <div className="flex flex-col items-center justify-center h-80 bg-red-50 border border-red-200 rounded-lg p-6">
            <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-xl font-bold text-red-800">Bir Hata Oluştu</h3>
            <p className="text-red-700 mt-2 text-center">{error}</p>
        </div>
    );
  }
  
  return (
    <div className="space-y-8">
      <div className="grid md:grid-cols-2 gap-6">
        <StatCard title="Toplam Uygulama" value={stats.totalSurveys} icon={<BarChart3 className="w-12 h-12 text-blue-500" />} delay={0} />
        <StatCard title="Toplam Katılımcı" value={stats.totalParticipants} icon={<Users className="w-12 h-12 text-green-500" />} delay={0.1} />
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Kurum Bazlı Kullanım Raporları</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gray-50">
                <th className="text-left py-3 px-4 text-gray-600 font-semibold tracking-wider">KURUM</th>
                <th className="text-center py-3 px-4 text-gray-600 font-semibold tracking-wider flex items-center justify-center gap-2">
                  <Key className="w-4 h-4" />
                  GİRİŞ KODLARI
                </th>
                <th className="text-center py-3 px-4 text-gray-600 font-semibold tracking-wider flex items-center justify-center gap-2">
                  <Users className="w-4 h-4" />
                  KATILIMCI
                </th>
                <th className="text-center py-3 px-4 text-gray-600 font-semibold tracking-wider flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  KATILIM ORANI
                </th>
              </tr>
            </thead>
            <tbody>
              {companyReports.map((report, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="py-4 px-4 text-gray-900 font-medium">{report.company}</td>
                  <td className="py-4 px-4 text-gray-700 text-center font-mono">{report.tokens}</td>
                  <td className="py-4 px-4 text-gray-700 text-center font-mono">{report.participantCount}</td>
                  <td className="py-4 px-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${parseInt(report.completion) > 75 ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                      {report.completion}
                    </span>
                  </td>
                </motion.tr>
              ))}
               {companyReports.length === 0 && !loading && (
                <tr>
                  <td colSpan="4" className="text-center py-12 text-gray-500">
                    Raporlanacak kurum verisi bulunamadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UsageReports;
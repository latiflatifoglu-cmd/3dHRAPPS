import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Users, CheckCircle2, Clock, Loader2, Key, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const CompanyReports = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState({
    totalSurveys: 0,
    totalParticipants: 0,
    completed: 0,
    pending: 0,
  });
  const [surveyResults, setSurveyResults] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const companyId = user?.user_metadata?.company_id;

  useEffect(() => {
    const fetchReportData = async () => {
      if (!companyId) return;
      setLoading(true);
      try {
        const { data, error } = await supabase.rpc('get_company_participants_with_status', {
          p_company_id: companyId
        });

        if (error) throw error;

        // Calculate Stats
        const totalParticipants = data.length;
        const totalSurveys = data.filter(p => p.token_id).length;
        const completed = data.filter(p => p.is_completed).length;
        const pending = data.filter(p => p.token_id && !p.is_completed).length;

        setStats({
          totalParticipants,
          totalSurveys,
          completed,
          pending
        });

        // Group by Survey Title
        const groupedResults = data.reduce((acc, curr) => {
          if (!curr.survey_title) return acc;
          
          if (!acc[curr.survey_title]) {
            acc[curr.survey_title] = {
              title: curr.survey_title,
              total: 0,
              completed: 0
            };
          }
          
          acc[curr.survey_title].total += 1;
          if (curr.is_completed) {
            acc[curr.survey_title].completed += 1;
          }
          
          return acc;
        }, {});

        const resultsArray = Object.values(groupedResults).map(item => ({
          survey_title: item.title,
          token_count: item.total,
          completion_percentage: item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0
        }));

        setSurveyResults(resultsArray);

      } catch (error) {
        console.error("Error fetching report stats:", error);
        toast({
          variant: "destructive",
          title: "Veri Hatası",
          description: "Rapor verileri alınırken bir hata oluştu."
        });
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [companyId, toast]);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-gray-500">Rapor verileri hesaplanıyor...</p>
      </div>
    );
  }

  const statIcons = [
    { label: 'Atanan Uygulama', value: stats.totalSurveys, icon: BarChart3, color: 'blue' },
    { label: 'Toplam Katılımcı', value: stats.totalParticipants, icon: Users, color: 'green' },
    { label: 'Tamamlanan Oturum', value: stats.completed, icon: CheckCircle2, color: 'purple' },
    { label: 'Bekleyen Katılımcı', value: stats.pending, icon: Clock, color: 'orange' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-4 gap-6">
        {statIcons.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 bg-${stat.color}-50 rounded-xl flex items-center justify-center border border-${stat.color}-100`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Uygulama Bazında İstatistikler
          </h2>
          <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-full border">Canlı Veri</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-gray-600 font-medium text-sm">Uygulama Adı</th>
                <th className="text-left py-3 px-4 text-gray-600 font-medium text-sm flex items-center gap-2">
                  <Key className="w-4 h-4" />
                  Dağıtılan Kod
                </th>
                <th className="text-left py-3 px-4 text-gray-600 font-medium text-sm">Tamamlanma Oranı</th>
              </tr>
            </thead>
            <tbody>
              {surveyResults.map((result, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-4 px-4 text-gray-900 font-medium">{result.survey_title}</td>
                  <td className="py-4 px-4 text-gray-700">{result.token_count}</td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-full max-w-[120px] bg-gray-200 rounded-full h-2.5 overflow-hidden">
                        <div 
                          className="bg-green-500 h-2.5 rounded-full transition-all duration-500" 
                          style={{ width: `${result.completion_percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-700 w-10">
                        %{result.completion_percentage}
                      </span>
                    </div>
                  </td>
                </motion.tr>
              ))}
               {surveyResults.length === 0 && !loading && (
                <tr>
                  <td colSpan="3" className="text-center py-12">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <AlertCircle className="w-10 h-10 mb-3 opacity-20" />
                      <p>Henüz herhangi bir uygulama verisi bulunmuyor.</p>
                    </div>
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

export default CompanyReports;
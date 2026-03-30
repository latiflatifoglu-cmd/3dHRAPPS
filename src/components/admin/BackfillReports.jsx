import React, { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button.jsx';
import { useToast } from '@/components/ui/use-toast.js';
import { Loader2, DatabaseZap } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card.jsx"; // Added .jsx extension

const BackfillReports = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const { toast } = useToast();

  const handleBackfill = async () => {
    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('backfill-reports', {
        method: 'POST',
      });

      if (error) {
        throw error;
      }
      
      setResult(data);
      toast({
        title: "Backfill Tamamlandı",
        description: `Başarıyla işlenen raporlar: ${data.processedCount}. Hatalar: ${data.errorCount}.`,
      });

    } catch (error) {
      console.error('Backfill error:', error);
      toast({
        title: "Backfill Hatası",
        description: error.message || "Raporları backfill yaparken bir hata oluştu.",
        variant: "destructive",
      });
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center">
          <DatabaseZap className="mr-2 h-6 w-6" />
          Rapor Verilerini Geriye Dönük Doldurma
        </CardTitle>
        <CardDescription>
          Bu işlem, mevcut tüm anket yanıtlarını işleyecek ve eksik rapor verilerini '3dpi_report_data' tablosuna ekleyecektir. Bu işlem, yalnızca bir kez çalıştırılması gereken bir dolgu görevidir.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-yellow-600 bg-yellow-50 p-3 rounded-md border border-yellow-200">
            <strong>Uyarı:</strong> Bu işlem, tamamlanan anketlerin sayısına bağlı olarak uzun sürebilir. Lütfen işlem tamamlanana kadar sayfadan ayrılmayın.
          </p>
          <Button onClick={handleBackfill} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                İşleniyor...
              </>
            ) : "Backfill İşlemini Başlat"}
          </Button>
        </div>
      </CardContent>
      {result && (
        <CardFooter>
          <div className="mt-4 w-full text-sm">
            <h4 className="font-semibold">İşlem Sonucu:</h4>
            {result.error ? (
              <p className="text-red-600">{result.error}</p>
            ) : (
              <pre className="bg-gray-100 p-2 rounded-md text-xs overflow-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            )}
          </div>
        </CardFooter>
      )}
    </Card>
  );
};

export default BackfillReports;
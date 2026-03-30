import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { Loader2, Search, RefreshCw, FilterX, History } from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

const AuditLogViewer = ({ context = 'admin', companyId = null }) => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    action: 'all',
    resource: 'all',
    search: ''
  });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('audit_logs')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });

      // Context-based filtering
      if (context === 'company' && (companyId || user?.user_metadata?.company_id)) {
        query = query.eq('company_id', companyId || user.user_metadata.company_id);
      }

      // UI Filters
      if (filters.action !== 'all') {
        query = query.eq('action', filters.action);
      }
      if (filters.resource !== 'all') {
        query = query.eq('resource', filters.resource);
      }
      if (filters.search) {
        query = query.or(`details.ilike.%${filters.search}%,user_email.ilike.%${filters.search}%`);
      }

      // Pagination
      const from = (pagination.page - 1) * pagination.limit;
      const to = from + pagination.limit - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;
      setLogs(data || []);
      setPagination(prev => ({ ...prev, total: count || 0 }));
      
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  }, [context, companyId, user, filters, pagination.page, pagination.limit]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const clearFilters = () => {
    setFilters({ action: 'all', resource: 'all', search: '' });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-end md:items-center mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <History className="w-5 h-5 text-gray-500" />
            İşlem Geçmişi
          </h3>
          <div className="flex gap-2">
             <Button variant="outline" size="sm" onClick={fetchLogs} disabled={loading}>
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
             </Button>
             {(filters.action !== 'all' || filters.resource !== 'all' || filters.search) && (
                 <Button variant="ghost" size="sm" onClick={clearFilters} className="text-red-500">
                     <FilterX className="w-4 h-4 mr-2" /> Filtreleri Temizle
                 </Button>
             )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Input 
              placeholder="Ara (Detay veya E-posta)..." 
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full"
            />
          </div>
          <div>
            <Select value={filters.action} onValueChange={(val) => handleFilterChange('action', val)}>
              <SelectTrigger><SelectValue placeholder="İşlem Tipi" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm İşlemler</SelectItem>
                <SelectItem value="CREATE">Oluşturma (Create)</SelectItem>
                <SelectItem value="UPDATE">Güncelleme (Update)</SelectItem>
                <SelectItem value="DELETE">Silme (Delete)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Select value={filters.resource} onValueChange={(val) => handleFilterChange('resource', val)}>
              <SelectTrigger><SelectValue placeholder="Kaynak" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Kaynaklar</SelectItem>
                <SelectItem value="Participant">Katılımcı</SelectItem>
                <SelectItem value="Company">Kurum</SelectItem>
                <SelectItem value="Company User">Kurum Kullanıcısı</SelectItem>
                <SelectItem value="Token">Giriş Kodu</SelectItem>
                <SelectItem value="Survey">Anket/Uygulama</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Tarih</TableHead>
              <TableHead>Kullanıcı</TableHead>
              <TableHead>İşlem</TableHead>
              <TableHead>Kaynak</TableHead>
              <TableHead>Detay</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center">
                  <div className="flex justify-center items-center h-full">
                    <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                  </div>
                </TableCell>
              </TableRow>
            ) : logs.length > 0 ? (
              logs.map((log) => (
                <TableRow key={log.id} className="hover:bg-gray-50/50">
                  <TableCell className="whitespace-nowrap text-xs text-gray-500">
                    {format(new Date(log.created_at), 'dd MMM yyyy HH:mm', { locale: tr })}
                  </TableCell>
                  <TableCell className="font-medium text-sm">{log.user_email}</TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium
                      ${log.action === 'CREATE' ? 'bg-green-100 text-green-800' : 
                        log.action === 'UPDATE' ? 'bg-blue-100 text-blue-800' : 
                        log.action === 'DELETE' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                      {log.action}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-gray-700">{log.resource}</TableCell>
                  <TableCell className="text-sm text-gray-600 max-w-md truncate" title={log.details}>
                    {log.details}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-gray-500">
                  Kayıt bulunamadı.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        
        {/* Simple Pagination Controls */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200 bg-gray-50">
            <span className="text-xs text-gray-500">
                Toplam {pagination.total} kayıttan {(pagination.page - 1) * pagination.limit + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} arası gösteriliyor
            </span>
            <div className="flex gap-2">
                <Button 
                    variant="outline" 
                    size="sm" 
                    disabled={pagination.page === 1}
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                >
                    Önceki
                </Button>
                <Button 
                    variant="outline" 
                    size="sm" 
                    disabled={pagination.page >= totalPages}
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                >
                    Sonraki
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AuditLogViewer;
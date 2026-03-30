import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Edit, Trash2, ChevronLeft, ChevronRight, FileText, Loader2, ChevronsUpDown, RefreshCw, CheckCircle2, Circle } from 'lucide-react';
import ParametricReport from '@/components/company/ParametricReport';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { cn } from '@/lib/utils';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { logActivity } from '@/lib/logger';

const ParticipantManagement = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [participants, setParticipants] = useState([]);
  const [availableTokens, setAvailableTokens] = useState([]);
  const [tokenLoading, setTokenLoading] = useState(false);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [isParametricReportOpen, setIsParametricReportOpen] = useState(false);
  const [editingParticipant, setEditingParticipant] = useState(null);
  const [parametricReportData, setParametricReportData] = useState(null);
  const [reportLoadingState, setReportLoadingState] = useState({ loading: false, participantId: null });

  const [formData, setFormData] = useState({ first_name: '', last_name: '', email: '', token_id: null, department_id: null });
  const [departmentName, setDepartmentName] = useState('');
  const [formTokenValue, setFormTokenValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isTokenPopoverOpen, setIsTokenPopoverOpen] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const companyId = user?.user_metadata?.company_id;

  const fetchData = useCallback(async (showToast = false) => {
    if (!companyId) return;
    setLoading(true);
    try {
      const { data: participantsData, error: participantsError } = await supabase
        .rpc('get_company_participants_with_status', { p_company_id: companyId });

      if (participantsError) throw participantsError;
      
      setParticipants(participantsData);

      const { data: departmentsData, error: departmentsError } = await supabase
        .from('departments')
        .select('id, name')
        .eq('company_id', companyId);

      if (departmentsError) throw departmentsError;
      setDepartments(departmentsData);
      
      if(showToast) {
        toast({ title: "Veri Yenilendi", description: "Katılımcı listesi ve durumları güncellendi." });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({ variant: "destructive", title: "Veri alınamadı", description: error.message });
    } finally {
      setLoading(false);
    }
  }, [companyId, toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fetchAvailableTokens = async () => {
      if (!companyId) return;
      setTokenLoading(true);
      try {
          const { data, error } = await supabase
              .from('tokens')
              .select('id, token_value')
              .eq('company_id', companyId)
              .is('employee_id', null);
          if (error) throw error;
          setAvailableTokens(data);
      } catch (error) {
          toast({ variant: "destructive", title: "Kodlar alınamadı", description: error.message });
      } finally {
          setTokenLoading(false);
      }
  };

  const resetForm = () => {
      setEditingParticipant(null);
      setFormData({ first_name: '', last_name: '', email: '', token_id: null, department_id: null });
      setDepartmentName('');
      setFormTokenValue('');
  };

  const handleOpenFormDialog = (participant = null) => {
    fetchAvailableTokens();
    if (participant) {
        setEditingParticipant(participant);
        setFormData({
            first_name: participant.first_name,
            last_name: participant.last_name,
            email: participant.email,
            token_id: participant.token_id || null,
            department_id: participant.department_id,
        });
        setDepartmentName(participant.department_name || '');
        setFormTokenValue(participant.token_value || 'Atanmamış');
    } else {
        resetForm();
    }
    setIsFormDialogOpen(true);
  };

  const handleCloseFormDialog = () => {
    setIsFormDialogOpen(false);
    resetForm();
  };
  
  const handleGenerateAndShowReport = async (participant) => {
      if (!participant.token_value) {
          toast({ variant: "destructive", title: "Hata", description: "Katılımcıya atanmış bir kod bulunamadı." });
          return;
      }

      setReportLoadingState({ loading: true, participantId: participant.employee_id });
      try {
          const { data, error } = await supabase.functions.invoke('get-parametric-report-by-token', {
              body: { token: participant.token_value },
          });

          if (error) throw error;
          
          if (!data || data.error) {
              throw new Error(data?.error || 'Rapor verisi henüz oluşturulmamış veya bulunamadı.');
          }
          
          const enrichedData = { ...data, name: participant.first_name, surname: participant.last_name };
          setParametricReportData(enrichedData);
          setIsParametricReportOpen(true);
          
      } catch (err) {
          console.error("Report generation error:", err);
          toast({ variant: "destructive", title: "Rapor Görüntülenemedi", description: err.message });
      } finally {
          setReportLoadingState({ loading: false, participantId: null });
      }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyId) return;
    setIsSubmitting(true);

    let finalDepartmentId = formData.department_id;

    try {
        if (departmentName && !departments.find(d => d.name.toLowerCase() === departmentName.toLowerCase())) {
            const { data: newDept, error: newDeptError } = await supabase
                .from('departments')
                .insert({ name: departmentName, company_id: companyId })
                .select()
                .single();
            if (newDeptError) throw newDeptError;
            finalDepartmentId = newDept.id;
            setDepartments(prev => [...prev, newDept]);
        } else {
            const existingDept = departments.find(d => d.name.toLowerCase() === departmentName.toLowerCase());
            finalDepartmentId = existingDept ? existingDept.id : null;
        }

        const payload = {
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email,
            department_id: finalDepartmentId,
        };

        if (editingParticipant) {
            const { error } = await supabase.from('employees').update(payload).eq('id', editingParticipant.employee_id);
            if (error) throw error;
            
            await logActivity({
                action: 'UPDATE',
                resource: 'Participant',
                details: `Updated participant: ${formData.first_name} ${formData.last_name} (${formData.email})`,
                user,
                companyId
            });

            toast({ title: "Başarılı", description: "Katılımcı bilgileri güncellendi." });
        } else {
            const employeePayload = {
                ...payload,
                company_id: companyId,
                hire_date: new Date().toISOString().slice(0, 10)
            };

            const { data: newEmployee, error } = await supabase.from('employees').insert(employeePayload).select().single();
            if (error) throw error;

            if (formData.token_id) {
                const { error: tokenUpdateError } = await supabase.from('tokens').update({ employee_id: newEmployee.id }).eq('id', formData.token_id);
                if (tokenUpdateError) console.error("Token update failed:", tokenUpdateError);
            }
            
            await logActivity({
                action: 'CREATE',
                resource: 'Participant',
                details: `Created participant: ${formData.first_name} ${formData.last_name} (${formData.email})`,
                user,
                companyId
            });

            toast({ title: "Başarılı", description: "Yeni katılımcı eklendi." });
        }
        
        fetchData();
        handleCloseFormDialog();
    } catch (error) {
        toast({ variant: "destructive", title: "İşlem Başarısız", description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDelete = async (participantId) => {
      try {
        const participant = participants.find(p => p.employee_id === participantId);
        const { error } = await supabase.from('employees').delete().eq('id', participantId);
        if (error) throw error;
        
        await logActivity({
            action: 'DELETE',
            resource: 'Participant',
            details: `Deleted participant: ${participant?.first_name} ${participant?.last_name}`,
            user,
            companyId
        });

        toast({ title: "Başarılı", description: "Katılımcı silindi." });
        fetchData();
      } catch (error) {
        toast({ variant: "destructive", title: "Silme Başarısız", description: "Bağlı kayıtlar nedeniyle silinemiyor olabilir." });
      }
  };
  
  const totalPages = Math.ceil(participants.length / rowsPerPage);
  const paginatedParticipants = participants.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  return (
    <>
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-900">Katılımcı Yönetimi</h2>
          <Button variant="outline" size="icon" onClick={() => fetchData(true)} disabled={loading} title="Veriyi Yenile">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
          <DialogTrigger asChild><Button onClick={() => handleOpenFormDialog()}><Plus className="w-4 h-4 mr-2" />Yeni Katılımcı</Button></DialogTrigger>
          <DialogContent onInteractOutside={(e) => { if (isSubmitting) e.preventDefault(); }}>
            <DialogHeader><DialogTitle>{editingParticipant ? 'Katılımcı Düzenle' : 'Yeni Katılımcı Ekle'}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="token_value">Giriş Kodu</Label>
                {editingParticipant ? (
                    <Input value={formTokenValue} readOnly disabled className="bg-gray-50" />
                ) : (
                    <Popover open={isTokenPopoverOpen} onOpenChange={setIsTokenPopoverOpen} modal={true}>
                        <PopoverTrigger asChild>
                            <Button variant="outline" role="combobox" aria-expanded={isTokenPopoverOpen} className="w-full justify-between" disabled={isSubmitting}>
                                {formTokenValue || "Giriş Kodu Seçin..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0 z-[60]">
                            <Command>
                                <CommandInput placeholder="Giriş kodu ara..." />
                                <CommandList>
                                    {tokenLoading && <div className="p-2 text-center text-sm">Yükleniyor...</div>}
                                    <CommandEmpty>Uygun kod bulunamadı.</CommandEmpty>
                                    <CommandGroup>
                                        {availableTokens.map((token) => (
                                            <CommandItem 
                                                key={token.id} 
                                                value={token.token_value}
                                                onSelect={() => {
                                                    setFormData(prev => ({ ...prev, token_id: token.id }));
                                                    setFormTokenValue(token.token_value);
                                                    setIsTokenPopoverOpen(false);
                                                }}
                                            >
                                                {token.token_value}
                                                <CheckCircle2 
                                                  className={cn(
                                                    "ml-auto h-4 w-4", 
                                                    formTokenValue === token.token_value ? "opacity-100" : "opacity-0"
                                                  )} 
                                                />
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                )}
              </div>
              <div className="space-y-2"><Label htmlFor="email">E-posta</Label><Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required disabled={isSubmitting}/></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="first_name">Ad</Label><Input id="first_name" value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} placeholder="Ad" required disabled={isSubmitting}/></div>
                <div className="space-y-2"><Label htmlFor="last_name">Soyad</Label><Input id="last_name" value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} placeholder="Soyad" required disabled={isSubmitting}/></div>
              </div>
              <div className="space-y-2">
                  <Label htmlFor="department">Departman</Label>
                  <Input id="department" placeholder="Departman yazın" value={departmentName} onChange={(e) => setDepartmentName(e.target.value)} disabled={isSubmitting} autoComplete="off" />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingParticipant ? 'Güncelle' : 'Ekle'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (<div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin" /></div>) : (
        <>
         <div className="rounded-md border"><Table><TableHeader><TableRow><TableHead>Ad Soyad</TableHead><TableHead>E-posta</TableHead><TableHead>Departman</TableHead><TableHead>Giriş Kodu</TableHead><TableHead>Durum</TableHead><TableHead className="text-right">Eylemler</TableHead></TableRow></TableHeader>
            <TableBody>
              {paginatedParticipants.length > 0 ? (
                paginatedParticipants.map((p) => (
                  <TableRow key={p.employee_id}>
                    <TableCell className="font-medium">{`${p.first_name} ${p.last_name}`}</TableCell>
                    <TableCell>{p.email}</TableCell>
                    <TableCell>{p.department_name || '-'}</TableCell>
                    <TableCell className="font-mono">{p.token_value || 'Atanmamış'}</TableCell>
                    <TableCell>
                        {p.token_value ? (
                            <div className="flex items-center gap-2">
                                {p.is_completed ? (
                                    <span className="flex items-center text-green-600 text-xs font-medium bg-green-50 px-2 py-1 rounded-full border border-green-100">
                                        <CheckCircle2 className="w-3 h-3 mr-1" />
                                        Tamamlandı
                                    </span>
                                ) : (
                                    <span className="flex items-center text-amber-600 text-xs font-medium bg-amber-50 px-2 py-1 rounded-full border border-amber-100" title={`${p.answer_count} / ${p.total_questions} soru yanıtlandı`}>
                                        <Circle className="w-3 h-3 mr-1" />
                                        {p.answer_count > 0 ? `Devam Ediyor (${Math.round(p.answer_count/p.total_questions * 100)}%)` : 'Başlamadı'}
                                    </span>
                                )}
                            </div>
                        ) : (
                            <span className="text-gray-400 text-xs">-</span>
                        )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-1">
                        <Button variant={p.is_completed ? "default" : "outline"} size="sm" onClick={() => handleGenerateAndShowReport(p)} title={!p.is_completed ? "Anket henüz tamamlanmadı" : "Rapor Oluştur"} disabled={!p.is_completed || reportLoadingState.loading} className={`${p.is_completed ? 'bg-blue-600 text-white hover:bg-blue-700' : 'text-gray-400 border-gray-200 bg-gray-50 cursor-not-allowed'} transition-all duration-200 px-3 py-1.5 h-8`}>
                            {reportLoadingState.loading && reportLoadingState.participantId === p.employee_id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />} Rapor
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleOpenFormDialog(p)} title="Düzenle"><Edit className="w-4 h-4" /></Button>
                         <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" title="Sil"><Trash2 className="w-4 h-4 text-red-500" /></Button></AlertDialogTrigger>
                            <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Emin misiniz?</AlertDialogTitle><AlertDialogDescription>Bu işlem geri alınamaz. Bu katılımcıyı kalıcı olarak silecektir.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>İptal</AlertDialogCancel><AlertDialogAction onClick={() => handleDelete(p.employee_id)} className="bg-red-500 hover:bg-red-600">Sil</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (<TableRow><TableCell colSpan={6} className="h-24 text-center text-gray-500">Bu kuruma ait katılımcı bulunamadı.</TableCell></TableRow>)}
            </TableBody>
          </Table></div>
        <div className="flex items-center justify-between space-x-2 py-4">
            <div className="text-sm text-muted-foreground">Toplam {participants.length} katılımcı.</div>
            <div className="flex items-center space-x-6 lg:space-x-8">
              <div className="flex items-center space-x-2"><p className="text-sm font-medium">Sayfa başına satır</p>
                <Select value={`${rowsPerPage}`} onValueChange={(value) => {setRowsPerPage(Number(value)); setCurrentPage(1);}}>
                  <SelectTrigger className="h-8 w-[70px]"><SelectValue placeholder={rowsPerPage} /></SelectTrigger>
                  <SelectContent side="top">{[10, 20, 30, 40, 50].map((pageSize) => (<SelectItem key={pageSize} value={`${pageSize}`}>{pageSize}</SelectItem>))}</SelectContent>
                </Select>
              </div>
              <div className="flex w-[100px] items-center justify-center text-sm font-medium">Sayfa {currentPage} / {totalPages}</div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" className="h-8 w-8 p-0" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1}><span className="sr-only">Önceki sayfa</span><ChevronLeft className="h-4 h-4" /></Button>
                <Button variant="outline" className="h-8 w-8 p-0" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}><span className="sr-only">Sonraki sayfa</span><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </div>
        </>
      )}
      </div>
      {isParametricReportOpen && <ParametricReport reportData={parametricReportData} onBack={() => setIsParametricReportOpen(false)} />}
    </>
  );
};

export default ParticipantManagement;
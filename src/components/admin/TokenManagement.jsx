import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'; // Added AlertDialogTrigger
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Edit, Trash2, Copy, RefreshCw, Layers, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from '@/lib/customSupabaseClient';

const TokenManagement = () => {
  const { toast } = useToast();
  const [tokens, setTokens] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [surveys, setSurveys] = useState([]);
  const [isSingleDialogOpen, setIsSingleDialogOpen] = useState(false);
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
  const [editingToken, setEditingToken] = useState(null);
  
  const initialSingleForm = { token_prefix: '', token_value: '', company_id: '', expiry_date: '', max_uses: 1 };
  const [singleFormData, setSingleFormData] = useState(initialSingleForm);
  const initialBulkForm = { token_prefix: '', count: 10, company_id: '', expiry_date: '', max_uses: 1 };
  const [bulkFormData, setBulkFormData] = useState(initialBulkForm);
  const initialManualBulkForm = { tokens: '', company_id: '', expiry_date: '', max_uses: 1 };
  const [manualBulkFormData, setManualBulkFormData] = useState(initialManualBulkForm);
  
  const [selectedSurveysForToken, setSelectedSurveysForToken] = useState(new Set());
  const [formLoading, setFormLoading] = useState(false);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTokensForDeletion, setSelectedTokensForDeletion] = useState(new Set());
  const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const generateRandomPart = useCallback(() => 'XXXXXXXXXX'.replace(/X/g, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".charAt(Math.floor(Math.random() * 36))), []);

  const fetchData = async () => {
    setLoadingData(true);
    
    const tokensPromise = supabase.from('tokens').select(`*, companies (name), token_surveys ( surveys (id, title) )`).order('created_at', { ascending: false });
    const companiesPromise = supabase.from('companies').select('id, name');
    const surveysPromise = supabase.from('surveys').select('id, title');
    
    const [{ data: tokensData, error: tokensError }, { data: companiesData, error: companiesError }, { data: surveysData, error: surveysError }] = await Promise.all([tokensPromise, companiesPromise, surveysPromise]);

    if (tokensError) toast({ title: "Hata", description: "Giriş kodları getirilemedi.", variant: "destructive" }); else setTokens(tokensData || []);
    if (companiesError) toast({ title: "Hata", description: "Kurumlar getirilemedi.", variant: "destructive" }); else setCompanies(companiesData || []);
    if (surveysError) toast({ title: "Hata", description: "Uygulamalar getirilemedi.", variant: "destructive" }); else setSurveys(surveysData || []);

    setLoadingData(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSurveySelection = (surveyId) => {
    setSelectedSurveysForToken(prev => {
      const newSet = new Set(prev);
      if (newSet.has(surveyId)) newSet.delete(surveyId); else newSet.add(surveyId);
      return newSet;
    });
  };

  const processTokenCreation = async (tokenData, surveyIds) => {
    const { data, error } = await supabase.from('tokens').insert(tokenData).select().single();
    if (error) throw error;
    if (surveyIds.size > 0) {
      const tokenSurveys = Array.from(surveyIds).map(survey_id => ({ token_id: data.id, survey_id }));
      const { error: tsError } = await supabase.from('token_surveys').insert(tokenSurveys);
      if (tsError) throw tsError;
    }
  };

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    const token_value = `${singleFormData.token_prefix}-${singleFormData.token_value}`;
    const tokenData = {
      token_value,
      company_id: singleFormData.company_id || null,
      expiry_date: singleFormData.expiry_date || null,
      max_uses: singleFormData.max_uses,
    };
    
    try {
      if (editingToken) {
        // Update logic
        const { error: tokenError } = await supabase.from('tokens').update(tokenData).eq('id', editingToken.id);
        if (tokenError) throw tokenError;

        const { error: deleteTsError } = await supabase.from('token_surveys').delete().eq('token_id', editingToken.id);
        if (deleteTsError) throw deleteTsError;

        if (selectedSurveysForToken.size > 0) {
          const tokenSurveys = Array.from(selectedSurveysForToken).map(survey_id => ({ token_id: editingToken.id, survey_id }));
          const { error: insertTsError } = await supabase.from('token_surveys').insert(tokenSurveys);
          if (insertTsError) throw insertTsError;
        }
        toast({ title: "Başarılı!", description: "Giriş kodu güncellendi." });
      } else {
        // Create logic
        await processTokenCreation(tokenData, selectedSurveysForToken);
        toast({ title: "Başarılı!", description: "Giriş kodu oluşturuldu." });
      }
      setIsSingleDialogOpen(false);
      fetchData();
    } catch (error) {
      toast({ title: "Hata", description: error.message, variant: "destructive" });
    }
    setFormLoading(false);
  };
  
 const handleBulkSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
        const tokensToCreate = Array.from({ length: bulkFormData.count }, () => ({
            token_value: `${bulkFormData.token_prefix}-${generateRandomPart()}`,
            company_id: bulkFormData.company_id || null,
            expiry_date: bulkFormData.expiry_date || null,
            max_uses: bulkFormData.max_uses
        }));
        
        const { data: insertedTokens, error: insertError } = await supabase.from('tokens').insert(tokensToCreate).select();
        if (insertError) throw insertError;
        
        if (selectedSurveysForToken.size > 0) {
            const allTokenSurveys = insertedTokens.flatMap(token => 
                Array.from(selectedSurveysForToken).map(survey_id => ({ token_id: token.id, survey_id }))
            );
            const { error: tsError } = await supabase.from('token_surveys').insert(allTokenSurveys);
            if (tsError) throw tsError;
        }

        toast({ title: "Başarılı!", description: `${bulkFormData.count} giriş kodu oluşturuldu.` });
        setIsBulkDialogOpen(false);
        fetchData();
    } catch (error) {
        toast({ title: "Toplu Oluşturma Hatası", description: error.message, variant: "destructive" });
    }
    setFormLoading(false);
  };

  const handleManualBulkSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
        const tokenLines = manualBulkFormData.tokens.split('\n').filter(t => t.trim() !== '');
        const tokensToCreate = tokenLines.map(token_value => ({
            token_value,
            company_id: manualBulkFormData.company_id || null,
            expiry_date: manualBulkFormData.expiry_date || null,
            max_uses: manualBulkFormData.max_uses
        }));

        const { data: insertedTokens, error: insertError } = await supabase.from('tokens').insert(tokensToCreate).select();
        if (insertError) throw insertError;

        if (selectedSurveysForToken.size > 0) {
            const allTokenSurveys = insertedTokens.flatMap(token =>
                Array.from(selectedSurveysForToken).map(survey_id => ({ token_id: token.id, survey_id }))
            );
            const { error: tsError } = await supabase.from('token_surveys').insert(allTokenSurveys);
            if (tsError) throw tsError;
        }

        toast({ title: "Başarılı!", description: `${tokenLines.length} giriş kodu manuel olarak eklendi.` });
        setIsBulkDialogOpen(false);
        fetchData();
    } catch (error) {
        toast({ title: "Manuel Ekleme Hatası", description: error.message, variant: "destructive" });
    }
    setFormLoading(false);
  };

  const handleOpenDialog = (token = null) => {
    if (token) {
        setEditingToken(token);
        const tokenParts = token.token_value.split('-');
        setSingleFormData({ 
            token_prefix: tokenParts.length > 1 ? tokenParts[0] : '',
            token_value: tokenParts.length > 1 ? tokenParts.slice(1).join('-') : token.token_value, 
            company_id: token.company_id, 
            expiry_date: token.expiry_date, 
            max_uses: token.max_uses 
        });
        setSelectedSurveysForToken(new Set((token.token_surveys || []).map(ts => ts.surveys.id)));
    } else {
        setEditingToken(null);
        setSingleFormData({ ...initialSingleForm, token_value: generateRandomPart() });
        setSelectedSurveysForToken(new Set());
    }
    setIsSingleDialogOpen(true);
  };
  
  const handleDelete = async (id) => {
    const { error } = await supabase.from('tokens').delete().eq('id', id);
    if(error) toast({ title: "Hata", description: error.message, variant: "destructive" });
    else {
        toast({ title: "Başarılı", description: "Giriş kodu silindi." });
        fetchData();
    }
  };

  const handleBulkDelete = async () => {
    const { error } = await supabase.from('tokens').delete().in('id', Array.from(selectedTokensForDeletion));
    if (error) {
        toast({ title: "Toplu Silme Hatası", description: error.message, variant: "destructive" });
    } else {
        toast({ title: "Başarılı!", description: `${selectedTokensForDeletion.size} giriş kodu silindi.` });
        setSelectedTokensForDeletion(new Set());
        fetchData();
    }
    setIsBulkDeleteConfirmOpen(false);
  };

  const copyToken = (token) => {
    navigator.clipboard.writeText(token);
    toast({ title: "Kopyalandı!", description: "Giriş kodu panoya kopyalandı." });
  };
  
  const openBulkDialog = () => {
    setBulkFormData(initialBulkForm);
    setManualBulkFormData(initialManualBulkForm);
    setSelectedSurveysForToken(new Set());
    setIsBulkDialogOpen(true);
  }
  
  const filteredTokens = tokens.filter(token => 
    token.token_value.toLowerCase().includes(searchTerm.toLowerCase()) ||
    token.companies?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTokens = filteredTokens.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredTokens.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedTokensForDeletion(new Set(currentTokens.map(t => t.id)));
    } else {
      setSelectedTokensForDeletion(new Set());
    }
  };

  const handleSelectToken = (tokenId, checked) => {
    setSelectedTokensForDeletion(prev => {
      const newSet = new Set(prev);
      if (checked) newSet.add(tokenId);
      else newSet.delete(tokenId);
      return newSet;
    });
  };

  const numSelected = selectedTokensForDeletion.size;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-900">Giriş Kodu Yönetimi</h2>
          {numSelected > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">{numSelected} seçildi</span>
              <AlertDialog open={isBulkDeleteConfirmOpen} onOpenChange={setIsBulkDeleteConfirmOpen}>
                <AlertDialogTrigger asChild><Button variant="destructive" size="sm"><Trash2 className="w-4 h-4 mr-2" />Toplu Sil</Button></AlertDialogTrigger>
                <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Emin misiniz?</AlertDialogTitle><AlertDialogDescription>Seçili {numSelected} adet giriş kodunu kalıcı olarak silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>İptal</AlertDialogCancel><AlertDialogAction onClick={handleBulkDelete}>Evet, Sil</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="flex-grow max-w-sm"><Input placeholder="Giriş kodu veya kurum adı ara..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
          <Dialog open={isBulkDialogOpen} onOpenChange={setIsBulkDialogOpen}><DialogTrigger asChild><Button variant="outline" onClick={openBulkDialog}><Layers className="w-4 h-4 mr-2" />Toplu Oluştur</Button></DialogTrigger>
            <DialogContent className="sm:max-w-2xl"><DialogHeader><DialogTitle>Toplu Giriş Kodu Oluştur</DialogTitle></DialogHeader>
              <Tabs defaultValue="auto-generate" className="w-full"><TabsList className="grid w-full grid-cols-2"><TabsTrigger value="auto-generate">Otomatik Oluştur</TabsTrigger><TabsTrigger value="manual-add">Manuel Ekleme</TabsTrigger></TabsList>
                <TabsContent value="auto-generate" className="pt-4"><form onSubmit={handleBulkSubmit} className="space-y-4">
                     <div className="space-y-2"><Label htmlFor="bulk-prefix">Giriş Kodu Ön Eki (6 Karakter)</Label><Input id="bulk-prefix" value={bulkFormData.token_prefix} onChange={(e) => setBulkFormData({ ...bulkFormData, token_prefix: e.target.value.toUpperCase() })} maxLength="6" required placeholder="örn: PROMO1" disabled={formLoading}/></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2"><Label htmlFor="bulk-count">Giriş Kodu Adedi</Label><Input id="bulk-count" type="number" min="1" max="100" value={bulkFormData.count} onChange={(e) => setBulkFormData({ ...bulkFormData, count: parseInt(e.target.value) })} required disabled={formLoading}/></div>
                      <div className="space-y-2"><Label htmlFor="bulk-company-auto">Kurum</Label><Select value={bulkFormData.company_id} onValueChange={(value) => setBulkFormData({ ...bulkFormData, company_id: value })} disabled={formLoading}><SelectTrigger><SelectValue placeholder="Kurum Seçin" /></SelectTrigger><SelectContent>{companies.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
                      <div className="space-y-2"><Label htmlFor="bulk-expiry-auto">Son Kullanma Tarihi</Label><Input id="bulk-expiry-auto" type="date" value={bulkFormData.expiry_date} onChange={(e) => setBulkFormData({ ...bulkFormData, expiry_date: e.target.value })} disabled={formLoading}/></div>
                      <div className="space-y-2"><Label htmlFor="bulk-max-uses-auto">Maksimum Kullanım</Label><Input id="bulk-max-uses-auto" type="number" min="1" value={bulkFormData.max_uses} onChange={(e) => setBulkFormData({ ...bulkFormData, max_uses: parseInt(e.target.value) })} required disabled={formLoading}/></div>
                    </div>
                    <div className="space-y-2"><Label>Uygulamaları Eşleştir</Label><div className="max-h-48 overflow-y-auto border rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">{surveys.map(survey => (<div key={survey.id} className="flex items-center space-x-2"><Checkbox id={`bulk-survey-auto-${survey.id}`} checked={selectedSurveysForToken.has(survey.id)} onCheckedChange={() => handleSurveySelection(survey.id)} disabled={formLoading}/><label htmlFor={`bulk-survey-auto-${survey.id}`} className="text-sm font-medium leading-none">{survey.title}</label></div>))}</div></div>
                    <Button type="submit" className="w-full" disabled={formLoading}>{formLoading ? <Loader2 className="animate-spin" /> : `Oluştur (${bulkFormData.count} Adet)`}</Button>
                  </form></TabsContent>
                 <TabsContent value="manual-add" className="pt-4"><form onSubmit={handleManualBulkSubmit} className="space-y-4">
                     <div className="space-y-2"><Label htmlFor="manual-tokens">Giriş Kodu Kodları (Her biri yeni satırda)</Label><Textarea id="manual-tokens" placeholder="ABC-1234567890&#10;DEF-0987654321&#10;..." rows={6} value={manualBulkFormData.tokens} onChange={(e) => setManualBulkFormData({ ...manualBulkFormData, tokens: e.target.value })} required disabled={formLoading}/></div>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                       <div className="space-y-2 md:col-span-1"><Label htmlFor="manual-company">Kurum</Label><Select value={manualBulkFormData.company_id} onValueChange={(value) => setManualBulkFormData({ ...manualBulkFormData, company_id: value })} disabled={formLoading}><SelectTrigger><SelectValue placeholder="Kurum Seçin" /></SelectTrigger><SelectContent>{companies.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
                       <div className="space-y-2"><Label htmlFor="manual-expiry">Son Kullanma Tarihi</Label><Input id="manual-expiry" type="date" value={manualBulkFormData.expiry_date} onChange={(e) => setManualBulkFormData({ ...manualBulkFormData, expiry_date: e.target.value })} disabled={formLoading}/></div>
                       <div className="space-y-2"><Label htmlFor="manual-max-uses">Maksimum Kullanım</Label><Input id="manual-max-uses" type="number" min="1" value={manualBulkFormData.max_uses} onChange={(e) => setManualBulkFormData({ ...manualBulkFormData, max_uses: parseInt(e.target.value) })} required disabled={formLoading}/></div>
                     </div>
                     <div className="space-y-2"><Label>Uygulamaları Eşleştir</Label><div className="max-h-48 overflow-y-auto border rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">{surveys.map(survey => (<div key={survey.id} className="flex items-center space-x-2"><Checkbox id={`bulk-survey-manual-${survey.id}`} checked={selectedSurveysForToken.has(survey.id)} onCheckedChange={() => handleSurveySelection(survey.id)} disabled={formLoading}/><label htmlFor={`bulk-survey-manual-${survey.id}`} className="text-sm font-medium leading-none">{survey.title}</label></div>))}</div></div>
                     <Button type="submit" className="w-full" disabled={formLoading}>{formLoading ? <Loader2 className="animate-spin"/> : 'Manuel Giriş Kodlarını Ekle'}</Button>
                   </form></TabsContent>
              </Tabs></DialogContent>
          </Dialog>

          <Dialog open={isSingleDialogOpen} onOpenChange={setIsSingleDialogOpen}><DialogTrigger asChild><Button onClick={() => handleOpenDialog()}><Plus className="w-4 h-4 mr-2" />Tekil Oluştur</Button></DialogTrigger>
            <DialogContent className="sm:max-w-2xl"><DialogHeader><DialogTitle>{editingToken ? 'Giriş Kodu Düzenle' : 'Yeni Giriş Kodu Oluştur'}</DialogTitle></DialogHeader>
              <form onSubmit={handleSingleSubmit} className="space-y-4">
                 <div className="space-y-2"><Label htmlFor="token_prefix">Giriş Kodu Ön Eki (6 Karakter)</Label><Input id="token_prefix" value={singleFormData.token_prefix} onChange={(e) => setSingleFormData({ ...singleFormData, token_prefix: e.target.value.toUpperCase() })} maxLength="6" placeholder="örn: ABCDEF" disabled={formLoading}/></div>
                 <div className="space-y-2"><Label htmlFor="token_value">Giriş Kodu Değeri (Otomatik)</Label><div className="flex gap-2"><Input id="token_value" value={`${singleFormData.token_prefix}-${singleFormData.token_value}`} readOnly />{!editingToken && <Button type="button" variant="outline" onClick={() => setSingleFormData({ ...singleFormData, token_value: generateRandomPart() })} disabled={formLoading}><RefreshCw className="w-4 h-4" /></Button>}</div></div>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   <div className="space-y-2 md:col-span-1"><Label htmlFor="company_id">Kurum</Label><Select value={singleFormData.company_id} onValueChange={(value) => setSingleFormData({ ...singleFormData, company_id: value })} disabled={formLoading}><SelectTrigger><SelectValue placeholder="Kurum Seçin" /></SelectTrigger><SelectContent>{companies.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
                   <div className="space-y-2"><Label htmlFor="expiry_date">Son Kullanma Tarihi</Label><Input id="expiry_date" type="date" value={singleFormData.expiry_date} onChange={(e) => setSingleFormData({ ...singleFormData, expiry_date: e.target.value })} disabled={formLoading}/></div>
                   <div className="space-y-2"><Label htmlFor="max_uses">Maksimum Kullanım</Label><Input id="max_uses" type="number" min="1" value={singleFormData.max_uses} onChange={(e) => setSingleFormData({ ...singleFormData, max_uses: parseInt(e.target.value) })} required disabled={formLoading}/></div>
                 </div>
                 <div className="space-y-2"><Label>Uygulamaları Eşleştir</Label><div className="max-h-48 overflow-y-auto border rounded-md p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">{surveys.map(survey => (<div key={survey.id} className="flex items-center space-x-2"><Checkbox id={`survey-${survey.id}`} checked={selectedSurveysForToken.has(survey.id)} onCheckedChange={() => handleSurveySelection(survey.id)} disabled={formLoading}/><label htmlFor={`survey-${survey.id}`} className="text-sm font-medium">{survey.title}</label></div>))}</div></div>
                 <Button type="submit" className="w-full" disabled={formLoading}>{formLoading ? <Loader2 className='animate-spin'/> : (editingToken ? 'Güncelle' : 'Oluştur')}</Button>
              </form></DialogContent>
          </Dialog>
        </div>
      </div>
        
    {loadingData ? <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin"/></div> : <>
      <div className="rounded-md border"><Table><TableHeader><TableRow><TableHead className="w-[40px]"><Checkbox checked={currentTokens.length > 0 && selectedTokensForDeletion.size === currentTokens.length} onCheckedChange={(checked) => handleSelectAll(checked)} aria-label="Tümünü seç" /></TableHead><TableHead className="w-[250px]">Giriş Kodu</TableHead><TableHead>Kurum</TableHead><TableHead>Atanan Uygulamalar</TableHead><TableHead>Kullanım</TableHead><TableHead>Son Kullanma Tarihi</TableHead><TableHead className="text-right">Eylemler</TableHead></TableRow></TableHeader>
          <TableBody>{currentTokens.length > 0 ? currentTokens.map((token) => (<TableRow key={token.id} data-state={selectedTokensForDeletion.has(token.id) && "selected"}>
                <TableCell><Checkbox checked={selectedTokensForDeletion.has(token.id)} onCheckedChange={(checked) => handleSelectToken(token.id, checked)} aria-label="Giriş kodunu seç" /></TableCell>
                <TableCell className="font-mono font-medium">{token.token_value}</TableCell>
                <TableCell>{token.companies?.name || 'Bireysel'}</TableCell>
                <TableCell><div className="flex flex-wrap gap-1 max-w-xs">{token.token_surveys.length > 0 ? token.token_surveys.map((ts) => (<span key={`${token.id}-${ts.surveys?.id || 'unk'}`} className="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">{ts.surveys?.title || 'Silinmiş'}</span>)) : <span className="text-xs text-gray-500">Yok</span>}</div></TableCell>
                <TableCell>{token.used_count}/{token.max_uses}</TableCell>
                <TableCell>{token.expiry_date ? new Date(token.expiry_date).toLocaleDateString() : 'Yok'}</TableCell>
                <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => copyToken(token.token_value)}><Copy className="w-4 h-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleOpenDialog(token)}><Edit className="w-4 h-4" /></Button><Button variant="destructive" size="icon" onClick={() => handleDelete(token.id)}><Trash2 className="w-4 h-4" /></Button></TableCell>
              </TableRow>)) : <TableRow><TableCell colSpan={7} className="text-center h-24">Giriş kodu bulunamadı.</TableCell></TableRow>}</TableBody>
        </Table></div>
      
      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-muted-foreground">Toplam {filteredTokens.length} giriş kodundan {filteredTokens.length > 0 ? indexOfFirstItem + 1 : 0}-{Math.min(indexOfLastItem, filteredTokens.length)} arası gösteriliyor.</div>
        <div className="flex items-center gap-4"><div className="flex items-center gap-2"><p className="text-sm font-medium">Sayfa başına:</p><Select value={`${itemsPerPage}`} onValueChange={(value) => { setItemsPerPage(Number(value)); setCurrentPage(1); }}><SelectTrigger className="h-8 w-[70px]"><SelectValue placeholder={itemsPerPage} /></SelectTrigger><SelectContent side="top">{[10, 20, 30, 40, 50].map((pageSize) => (<SelectItem key={pageSize} value={`${pageSize}`}>{pageSize}</SelectItem>))}</SelectContent></Select></div>
            <div className="flex w-[100px] items-center justify-center text-sm font-medium">Sayfa {currentPage} / {totalPages > 0 ? totalPages : 1}</div>
            <div className="flex items-center gap-2"><Button variant="outline" className="h-8 w-8 p-0" onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1}><span className="sr-only">Önceki sayfa</span><ChevronLeft className="h-4 w-4" /></Button><Button variant="outline" className="h-8 w-8 p-0" onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages || totalPages === 0}><span className="sr-only">Sonraki sayfa</span><ChevronRight className="h-4 w-4" /></Button></div>
        </div>
      </div>
    </>}

    </div>
  );
};

export default TokenManagement;
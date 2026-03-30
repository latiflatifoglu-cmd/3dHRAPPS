import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Mail, Send, Loader2, Info, AlertTriangle } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

const InvitationManagement = () => {
  const { toast } = useToast();
  const { user } = useAuth();

  const [participants, setParticipants] = useState([]);
  const [sentInvitations, setSentInvitations] = useState([]); 

  const [selectedParticipantId, setSelectedParticipantId] = useState('');

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const fetchParticipants = async () => {
      // Ensure we don't fetch if user data isn't fully loaded yet
      if (!user || !user.user_metadata?.company_id) {
        if (user) setLoading(false); // If user exists but no company_id, stop loading
        return;
      }
      
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('employees')
          .select('id, first_name, last_name, email')
          .eq('company_id', user.user_metadata.company_id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (data) {
          setParticipants(data.map(p => ({
            id: p.id,
            name: `${p.first_name} ${p.last_name}`,
            email: p.email
          })));
        }
      } catch (error) {
        console.error('Error fetching participants:', error);
        toast({ variant: "destructive", title: "Hata", description: "Katılımcı listesi yüklenemedi." });
      } finally {
        setLoading(false);
      }
    };

    fetchParticipants();
  }, [user, toast]);

  const handleSendInvitation = (e) => {
    e.preventDefault();
    if (!selectedParticipantId) {
        toast({ title: "Eksik Bilgi", description: "Lütfen bir katılımcı seçin.", variant: "destructive" });
        return;
    }
    setSending(true);
    // Simulate sending
    setTimeout(() => {
        toast({ title: "🚧 Özellik Uygulanmadı", description: "Bu özellik henüz uygulanmadı—ama endişelenmeyin! Bir sonraki komutunuzda isteyebilirsiniz! 🚀" });
        setSending(false);
    }, 500);
  };
  
  if (loading) {
    return <div className="flex justify-center items-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Davet Mektubu Gönder</h2>
          <Dialog><DialogTrigger asChild><Button variant="ghost" size="icon"><Info className="w-5 h-5 text-gray-500" /></Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Davet Sistemi Nasıl Çalışır?</DialogTitle></DialogHeader><DialogDescription className="space-y-2"><p>Bu bölümden seçtiğiniz katılımcılara platforma giriş yapmaları için bir davet e-postası gönderebilirsiniz.</p><p>E-posta, katılımcının giriş yapabileceği linki ve gerekli bilgileri içerir.</p><p className="font-bold text-red-600 mt-4">ÖNEMLİ: Bu özellik, bir e-posta gönderme servisi (örn: Resend, SendGrid) entegrasyonu gerektirir. Şu anki haliyle fonksiyonel değildir.</p></DialogDescription></DialogContent></Dialog>
        </div>
        
        <div className="bg-yellow-50 border-l-4 border-yellow-500 text-yellow-800 p-4 rounded-md mb-6 flex items-start space-x-3">
          <AlertTriangle className="h-5 w-5 mt-0.5"/>
          <div>
            <h3 className="font-bold">Entegrasyon Gerekli</h3>
            <p className="text-sm">E-posta gönderme özelliği şu an aktif değil. Bu özelliğin çalışması için bir e-posta servis sağlayıcısı entegrasyonu gereklidir.</p>
          </div>
        </div>

        <form onSubmit={handleSendInvitation} className="space-y-4">
          <div>
            <Label>Katılımcı Seçin</Label>
            <Select value={selectedParticipantId} onValueChange={setSelectedParticipantId}>
              <SelectTrigger><SelectValue placeholder="Bir katılımcı seçin..." /></SelectTrigger>
              <SelectContent>
                {participants.length > 0 ? (
                  participants.map(p => <SelectItem key={p.id} value={p.id}>{p.name} ({p.email})</SelectItem>)
                ) : (
                  <div className="p-4 text-center text-sm text-gray-500">Davet gönderilecek katılımcı bulunmuyor.</div>
                )}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={sending || !selectedParticipantId}>
            {sending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
            Davet Gönder
          </Button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Gönderilen Davetler</h2>
        <div className="space-y-4">
          {sentInvitations.length > 0 ? sentInvitations.map((invitation, index) => (
            <motion.div key={invitation.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center"><Mail className="w-6 h-6 text-purple-600" /></div>
                  <div>
                    <h3 className="font-semibold text-lg">{invitation.participant_name}</h3>
                    <p className="text-sm text-gray-600">{invitation.email}</p>
                    <p className="text-sm text-gray-500 mt-1">Son Gönderim: {new Date(invitation.sent_at).toLocaleString()}</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">{invitation.status}</span>
              </div>
            </motion.div>
          )) : <p className="text-center text-gray-500 py-8">Henüz gönderilmiş davet bulunmuyor.</p>}
        </div>
      </div>
    </div>
  );
};

export default InvitationManagement;
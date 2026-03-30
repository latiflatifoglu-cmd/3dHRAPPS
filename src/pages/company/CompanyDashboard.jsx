import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx';
import { useToast } from '@/components/ui/use-toast.js';
import { LogOut, Users, Mail, DollarSign, BarChart3, UserCog, History } from 'lucide-react'; 
import ParticipantManagement from '@/components/company/ParticipantManagement.jsx';
import InvitationManagement from '@/components/company/InvitationManagement.jsx';
import CompanyPricing from '@/components/company/CompanyPricing.jsx';
import CompanyReports from '@/components/company/CompanyReports.jsx';
import ProfileManagement from '@/components/shared/ProfileManagement.jsx';
import AuditLogViewer from '@/components/shared/AuditLogViewer';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog.jsx';
import { useAuth } from '@/contexts/SupabaseAuthContext.jsx';

const CompanyDashboard = () => {
  const { toast } = useToast();
  const { user, signOut } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleLogout = async () => {
    await signOut({ redirectTo: '/company/login' });
    toast({
      title: "Çıkış Yapıldı",
      description: "Güvenli bir şekilde çıkış yaptınız.",
    });
  };

  return (
    <>
      <Helmet>
        <title>Kurum Paneli - 3dHR Platform</title>
        <meta name="description" content="3dHR Platform kurum yönetim paneli" />
        <meta charSet="utf-8" />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">3D</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Kurum Paneli</h1>
                  <p className="text-sm text-gray-600">{user?.user_metadata?.full_name || user?.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <UserCog className="w-5 h-5" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Profil Ayarları</DialogTitle>
                    </DialogHeader>
                    <ProfileManagement closeDialog={() => setIsProfileOpen(false)} />
                  </DialogContent>
                </Dialog>
                <Button onClick={handleLogout} variant="outline">
                  <LogOut className="w-4 h-4 mr-2" />
                  Çıkış
                </Button>
              </div>
            </div>
          </div>
        </nav>

        <div className="px-4 sm:px-6 lg:px-8 py-8 flex-grow">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Tabs defaultValue="participants" className="space-y-6">
              <TabsList className="grid grid-cols-3 md:grid-cols-5 gap-2 bg-white p-2 rounded-xl shadow-sm h-auto">
                <TabsTrigger value="participants" className="flex items-center gap-2"><Users className="w-4 h-4" />Katılımcılar</TabsTrigger>
                <TabsTrigger value="invitations" className="flex items-center gap-2"><Mail className="w-4 h-4" />Davetler</TabsTrigger>
                <TabsTrigger value="reports" className="flex items-center gap-2"><BarChart3 className="w-4 h-4" />Raporlar</TabsTrigger>
                <TabsTrigger value="logs" className="flex items-center gap-2"><History className="w-4 h-4" />İşlem Kayıtları</TabsTrigger>
                <TabsTrigger value="pricing" className="flex items-center gap-2"><DollarSign className="w-4 h-4" />Ücretlendirme</TabsTrigger>
              </TabsList>

              <TabsContent value="participants"><ParticipantManagement /></TabsContent>
              <TabsContent value="invitations"><InvitationManagement /></TabsContent>
              <TabsContent value="reports"><CompanyReports /></TabsContent>
              <TabsContent value="logs"><AuditLogViewer context="company" /></TabsContent>
              <TabsContent value="pricing"><CompanyPricing /></TabsContent>
            </Tabs>
          </motion.div>
        </div>
        <p className="text-center text-sm text-gray-500 mt-6 mb-4">
          &copy; {new Date().getFullYear()} 3dHR Platformu. Tüm hakları saklıdır.
        </p>
      </div>
    </>
  );
};

export default CompanyDashboard;
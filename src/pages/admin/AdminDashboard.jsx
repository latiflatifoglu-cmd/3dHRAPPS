import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.jsx";
import CompanyManagement from "@/components/admin/CompanyManagement";
import SurveyManagement from "@/components/admin/SurveyManagement";
import TokenManagement from "@/components/admin/TokenManagement";
import PricingManagement from "@/components/admin/PricingManagement";
import UsageReports from "@/components/admin/UsageReports";
import { Button } from '@/components/ui/button.jsx';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useNavigate } from 'react-router-dom';
import { Building, FileText, Key, DollarSign, BarChart, LogOut, Wrench, History } from 'lucide-react';
import CompanyUserManagement from '@/components/admin/CompanyUserManagement';
import QuestionManagement from '@/components/admin/QuestionManagement';
import BackfillReports from '@/components/admin/BackfillReports.jsx';
import AuditLogViewer from '@/components/shared/AuditLogViewer';

function AdminDashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Admin Paneli</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">Hoş Geldiniz, {user?.email}</span>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" /> Çıkış Yap
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Tabs defaultValue="companies" className="w-full">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-9 overflow-x-auto h-auto">
            <TabsTrigger value="companies"><Building className="mr-2 h-4 w-4"/>Şirketler</TabsTrigger>
            <TabsTrigger value="company-users"><Building className="mr-2 h-4 w-4"/>Users</TabsTrigger>
            <TabsTrigger value="surveys"><FileText className="mr-2 h-4 w-4"/>Anketler</TabsTrigger>
            <TabsTrigger value="questions"><FileText className="mr-2 h-4 w-4"/>Sorular</TabsTrigger>
            <TabsTrigger value="tokens"><Key className="mr-2 h-4 w-4"/>Tokenlar</TabsTrigger>
            <TabsTrigger value="pricing"><DollarSign className="mr-2 h-4 w-4"/>Fiyat</TabsTrigger>
            <TabsTrigger value="reports"><BarChart className="mr-2 h-4 w-4"/>Raporlar</TabsTrigger>
            <TabsTrigger value="audit-logs"><History className="mr-2 h-4 w-4"/>Loglar</TabsTrigger>
            <TabsTrigger value="backfill"><Wrench className="mr-2 h-4 w-4"/>Araçlar</TabsTrigger>
          </TabsList>
          
          <TabsContent value="companies" className="mt-4"><CompanyManagement /></TabsContent>
          <TabsContent value="company-users" className="mt-4"><CompanyUserManagement /></TabsContent>
          <TabsContent value="surveys" className="mt-4"><SurveyManagement /></TabsContent>
          <TabsContent value="questions" className="mt-4"><QuestionManagement /></TabsContent>
          <TabsContent value="tokens" className="mt-4"><TokenManagement /></TabsContent>
          <TabsContent value="pricing" className="mt-4"><PricingManagement /></TabsContent>
          <TabsContent value="reports" className="mt-4"><UsageReports /></TabsContent>
          <TabsContent value="audit-logs" className="mt-4"><AuditLogViewer context="admin" /></TabsContent>
          <TabsContent value="backfill" className="mt-4"><BackfillReports /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default AdminDashboard;
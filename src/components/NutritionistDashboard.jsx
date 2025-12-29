// src/components/NutritionistDashboard.jsx

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Activity, Plus, CalendarDays, Send, FileText, ClipboardCopy } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import PatientList from './PatientList';
import ConsultationHistory from './ConsultationHistory';
import PatientFollowUpList from './PatientFollowUpList';
import FollowUpFormCreator from './FollowUpFormCreator';
import ManageForms from './ManageForms';
import { useToast } from '@/components/ui/use-toast';

// ✅ REMOVIDO: O componente DashboardHeader foi completamente removido daqui.

const StatCard = ({ title, value, icon, delay }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="w-full sm:w-1-2 md:w-1-3 lg:w-1-4 xl:w-1-5 flex-grow">
        <Card className="shadow-sm hover:shadow-md transition-shadow h-full">
            <CardContent className="p-5 h-full">
                <div className="flex items-center justify-between h-full">
                    <div>
                        <p className="text-sm font-medium text-gray-500">{title}</p>
                        <p className="text-2xl font-bold text-gray-800">{String(value)}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 shrink-0">
                        {icon}
                    </div>
                </div>
            </CardContent>
        </Card>
    </motion.div>
);

const ReferralCodeCard = ({ code, delay }) => {
  const { toast } = useToast();
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast({ title: "Código Copiado!", description: "Você pode compartilhar este código." });
  };
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="w-full sm:w-1-2 md:w-1-3 lg:w-1-4 xl:w-1-5 flex-grow">
      <Card className="shadow-lg border border-green-200 bg-green-50 h-full">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-green-800">Seu Código de Vínculo</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-3xl font-bold tracking-widest text-green-600">{code}</p>
          <Button variant="ghost" size="icon" onClick={handleCopy} className="text-green-600 hover:bg-green-100"><ClipboardCopy className="w-6 h-6" /></Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const NutritionistDashboard = (props) => {
  const { user, consultations, userAccounts, onViewPatientProfile, followUpForms, followUpRequests, createFollowUpForm, deleteFollowUpForm, deleteFollowUpRequest } = props;
  
  const [activeTab, setActiveTab] = useState("patients");
  const [showFollowUpCreator, setShowFollowUpCreator] = useState(false);
  const [isManagingForms, setIsManagingForms] = useState(false);

  const myPatients = useMemo(() => userAccounts.filter(acc => acc.type === 'patient' && acc.nutritionist_id === user.id), [userAccounts, user.id]);
  const myConsultations = useMemo(() => consultations.filter(c => c.nutritionist_id === user.id), [consultations, user.id]);
  const myFollowUpForms = useMemo(() => followUpForms.filter(form => form.nutritionist_id === user.id), [followUpForms, user.id]);
  const myFollowUpRequests = useMemo(() => followUpRequests.filter(req => req.nutritionist_id === user.id), [followUpRequests, user.id]);

  const stats = useMemo(() => ({
    totalPatients: myPatients.length || 0,
    totalConsultations: myConsultations.length || 0,
    thisMonth: myConsultations.filter(c => new Date(c.date).getMonth() === new Date().getMonth()).length || 0,
    totalFollowUpForms: myFollowUpForms.length || 0,
  }), [myPatients, myConsultations, myFollowUpForms]);

  const handleCreateFormSubmit = async (formData) => {
    if (await createFollowUpForm(formData)) {
      setShowFollowUpCreator(false);
    }
  };

  return (
    // ✅ CORREÇÃO: O componente agora retorna um Fragment (<>) em vez de uma <div>
    // e não chama mais o <DashboardHeader>
    <>
        <div className="flex flex-wrap gap-6 mb-8">
            {user.referral_code_nutri && <ReferralCodeCard code={user.referral_code_nutri} delay={0.1}/>}
            <StatCard title="Pacientes Ativos" value={stats.totalPatients} icon={<Users />} delay={0.2}/>
            <StatCard title="Consultas (Mês)" value={stats.thisMonth} icon={<CalendarDays />} delay={0.3}/>
            <StatCard title="Total de Consultas" value={stats.totalConsultations} icon={<Activity />} delay={0.4}/>
            <StatCard title="Formulários Criados" value={stats.totalFollowUpForms} icon={<FileText />} delay={0.5}/>
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <TabsList className="horizontal-scroll-tabs">
              <TabsTrigger value="patients">Pacientes</TabsTrigger>
              <TabsTrigger value="history">Histórico Geral</TabsTrigger>
              <TabsTrigger value="followUps">Acompanhamentos</TabsTrigger>
            </TabsList>
            {activeTab === 'followUps' && (
              <div className="flex gap-2 w-full sm:w-auto">
                <Button onClick={() => setShowFollowUpCreator(true)} className="flex-1"><Plus className="w-4 h-4 mr-2" />Criar Formulário</Button>
                <Button onClick={() => setIsManagingForms(true)} variant="outline" className="flex-1">Gerenciar</Button>
              </div>
            )}
          </div>
          <TabsContent value="patients"><PatientList patients={myPatients} consultations={consultations} onViewPatientProfile={onViewPatientProfile} currentUserProfessionalId={user.id} professionalType="nutritionist"/></TabsContent>
          <TabsContent value="history"><ConsultationHistory consultations={myConsultations} userType="nutritionist" /></TabsContent>
          
          <TabsContent value="followUps">
            <div className="max-h-[600px] overflow-y-auto pr-2">
              <PatientFollowUpList 
                requests={myFollowUpRequests} 
                forms={myFollowUpForms} 
                isNutritionistView={true} 
                userAccounts={userAccounts} 
                deleteFollowUpRequest={deleteFollowUpRequest}
              />
            </div>
          </TabsContent>
        </Tabs>

        <Dialog open={showFollowUpCreator} onOpenChange={setShowFollowUpCreator}><DialogContent><DialogHeader><DialogTitle>Criar Novo Formulário</DialogTitle><DialogDescription>Crie perguntas para seus pacientes responderem.</DialogDescription></DialogHeader><FollowUpFormCreator onSubmit={handleCreateFormSubmit} /></DialogContent></Dialog>
        <Dialog open={isManagingForms} onOpenChange={setIsManagingForms}><DialogContent><DialogHeader><DialogTitle>Gerenciar Formulários</DialogTitle></DialogHeader><ManageForms forms={myFollowUpForms} onBack={() => setIsManagingForms(false)} onDelete={deleteFollowUpForm} onEdit={() => {}} /></DialogContent></Dialog>
    </>
  );
};

export default NutritionistDashboard;
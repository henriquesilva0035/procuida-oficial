// src/components/Dashboard.jsx - VERSÃO COM SCROLL CORRIGIDO NO MODAL

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Utensils, Dumbbell, BookOpen, ListChecks, Users, LogOut, Weight, Target, Link2, FileHeart, Download, CheckCircle, Apple } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { Input } from './ui/input';
import { Label } from './ui/label';
import ConsultationHistory from '@/components/ConsultationHistory';
import TrainingPlanView from '@/components/TrainingPlanView';
import WorkoutLog from '@/components/WorkoutLog';
import PatientFollowUpList from '@/components/PatientFollowUpList';
import WorkoutHistory from './WorkoutHistory';
import MealPlanView from './MealPlanView';
import { supabase } from '@/lib/supabaseClient';

const DashboardHeader = ({ user, onLogout }) => (
    <header className="bg-white shadow-sm border-b"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex justify-between items-center h-16"><div className="flex items-center space-x-3"><span className="text-xl font-bold text-gray-800">ProCuida</span></div><div className="flex items-center space-x-3"><Avatar className="w-9 h-9 border-2 border-blue-200"><AvatarImage src={user.avatar} /><AvatarFallback>{user.name?.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar><div className="hidden md:block"><p className="text-sm font-medium text-gray-800">{user.name}</p><p className="text-xs text-gray-500 capitalize">Paciente</p></div><Button variant="ghost" size="icon" onClick={onLogout}><LogOut className="w-5 h-5" /></Button></div></div></div></header>
);

const StatCard = ({ title, value, icon, delay }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 xl:w-1/5 flex-grow"><Card className="shadow-sm hover:shadow-md transition-shadow h-full"><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-gray-500">{title}</p><p className="text-2xl font-bold text-gray-800 truncate" title={String(value)}>{String(value)}</p></div><div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">{icon}</div></div></CardContent></Card></motion.div>
);

const ActionCard = ({ title, description, icon, onClick, delay }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 xl:w-1/5 flex-grow"><Card className="shadow-sm border-2 border-dashed border-blue-200 bg-blue-50 h-full hover:bg-blue-100 hover:border-blue-400 cursor-pointer" onClick={onClick}><CardContent className="p-5 text-center flex flex-col items-center justify-center h-full">{icon}<p className="text-sm font-semibold text-blue-800 mt-2">{title}</p><p className="text-xs text-blue-600">{description}</p></CardContent></Card></motion.div>
);

const ProfileInfoCard = ({ user, nutritionist, personal }) => (
    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 p-6 bg-white rounded-xl shadow-lg flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 md:space-x-6"><div className="flex items-center space-x-4"><Avatar className="w-16 h-16 border-4 border-blue-500"><AvatarImage src={user.avatar} /><AvatarFallback className="text-xl">{user.name?.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback></Avatar><div><h1 className="text-2xl font-bold text-gray-800">{user.name}</h1><div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 mt-1">{user.age && <span>Idade: {user.age}</span>}{user.sex && <span className="capitalize">Sexo: {user.sex}</span>}</div></div></div><div className="flex flex-col md:flex-row gap-x-6 gap-y-2 text-center md:text-right">{nutritionist && (<div><p className="text-sm text-gray-500">Seu Nutricionista</p><p className="font-semibold text-blue-700">{nutritionist.name}</p></div>)}{personal && (<div><p className="text-sm text-gray-500">Seu Personal</p><p className="font-semibold text-indigo-700">{personal.name}</p></div>)}</div></motion.div>
);

const Dashboard = (props) => {
  const { user, patientDetails, onLogout, consultations, userAccounts, trainingPlans, logWorkoutSession, exercises, followUpForms, followUpRequests, submitFollowUpResponse, linkProfessional, findProfessionalByCode, mealPlans, workoutSessions, patientExams } = props;
  
  const [workoutToLog, setWorkoutToLog] = useState(null);
  const [showLinkProfessionalModal, setShowLinkProfessionalModal] = useState(false);
  const [profCode, setProfCode] = useState('');
  const [foundProfessional, setFoundProfessional] = useState(null);
  const [isCheckingCode, setIsCheckingCode] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  
  const initialTab = useMemo(() => {
    if (patientDetails?.nutritionist_id) return "nutrition";
    if (patientDetails?.personal_id) return "training";
    return "none";
  }, [patientDetails]);

  const [activeTab, setActiveTab] = useState(initialTab);
  useEffect(() => { setActiveTab(initialTab); }, [initialTab]);

  const linkedNutritionist = useMemo(() => !patientDetails?.nutritionist_id ? null : userAccounts.find(acc => acc.id === patientDetails.nutritionist_id), [patientDetails, userAccounts]);
  const linkedPersonal = useMemo(() => !patientDetails?.personal_id ? null : userAccounts.find(acc => acc.id === patientDetails.personal_id), [patientDetails, userAccounts]);
  const userConsultations = useMemo(() => consultations.filter(c => c.patient_id === user.id).sort((a, b) => new Date(b.date) - new Date(a.date)), [consultations, user.id]);
  const userTrainingPlans = useMemo(() => trainingPlans.filter(tp => tp.patient_id === user.id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)), [trainingPlans, user.id]);
  const userFollowUpRequests = useMemo(() => followUpRequests.filter(req => req.patient_id === user.id).sort((a, b) => new Date(b.sent_at) - new Date(a.sent_at)), [followUpRequests, user.id]);
  const userMealPlans = useMemo(() => mealPlans.filter(mp => mp.patient_id === user.id), [mealPlans, user.id]);
  const userPatientExams = useMemo(() => patientExams.filter(exam => exam.patient_id === user.id), [patientExams, user.id]);

  const stats = useMemo(() => {
    const latestConsultation = userConsultations[0];
    return {
        totalConsultations: userConsultations.length || 0,
        currentWeight: latestConsultation?.measurements?.weight || 'N/A',
        activePlan: userTrainingPlans[0]?.name || 'Nenhum',
        pendingFollowUps: userFollowUpRequests.filter(f => f.status === 'pending').length || 0,
    };
  }, [userConsultations, userTrainingPlans, userFollowUpRequests]);

  const handleStartWorkout = (dayData, dayKey) => setWorkoutToLog({ ...dayData, dayKey });
  const handleFinishWorkout = async (workoutData) => {
    const success = await logWorkoutSession(workoutData); // Salva o resultado
    if (success) {
        toast({ title: "Treino Registrado!", description: "Bom trabalho!" });
    }
    setWorkoutToLog(null);
    return success; // ✅ AVISA DE VOLTA SE DEU CERTO
  };
  
  const handleCheckCode = async () => {
    if (profCode.length !== 4) return;
    setIsCheckingCode(true);
    const professional = await findProfessionalByCode(profCode);
    if (professional) {
      setFoundProfessional(professional);
    } else {
        toast({ title: "Código Inválido", description: "Nenhum profissional encontrado.", variant: "destructive" });
        setFoundProfessional(null);
    }
    setIsCheckingCode(false);
  };
  
  const handleConfirmLink = async () => {
    if (!foundProfessional) return;
    setIsLinking(true);
    if (await linkProfessional(foundProfessional)) {
      setShowLinkProfessionalModal(false); setProfCode(''); setFoundProfessional(null);
    }
    setIsLinking(false);
  };
  
  const handleDownloadExam = useCallback(async (filePath) => {
    try {
      const { data, error } = await supabase.storage.from('patient-exams').createSignedUrl(filePath, 60);
      if (error) throw error;
      window.open(data.signedUrl, '_blank');
    } catch (error) { toast({ title: "Erro", description: "Não foi possível gerar o link para o exame.", variant: "destructive" }); }
  }, [supabase]);

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader user={user} onLogout={onLogout} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProfileInfoCard user={user} nutritionist={linkedNutritionist} personal={linkedPersonal} />
        <div className="flex flex-wrap gap-6 mb-8">
          {linkedNutritionist ? (<StatCard title="Consultas Nutri" value={stats.totalConsultations} icon={<Utensils />} delay={0.1} />) : (<ActionCard title="Vincular Nutri" description="Adicione o código." icon={<Link2 className="w-8 h-8 text-green-500"/>} onClick={() => setShowLinkProfessionalModal(true)} delay={0.1} /> )}
          {linkedPersonal ? (<StatCard title="Plano de Treino" value={stats.activePlan} icon={<Dumbbell />} delay={0.2} />) : (<ActionCard title="Vincular Personal" description="Adicione o código." icon={<Link2 className="w-8 h-8 text-blue-500"/>} onClick={() => setShowLinkProfessionalModal(true)} delay={0.2} /> )}
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          {(linkedNutritionist || linkedPersonal) ? (
            <Tabs defaultValue={initialTab} value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="w-full justify-start rounded-lg p-1 bg-white shadow horizontal-scroll-tabs">
                {linkedNutritionist && (<><TabsTrigger value="nutrition"><Utensils className="w-4 h-4 mr-2"/>Consultas</TabsTrigger><TabsTrigger value="meal_plan"><Apple className="w-4 h-4 mr-2"/>Plano Alimentar</TabsTrigger><TabsTrigger value="followUpsPatient"><ListChecks className="w-4 h-4 mr-2"/>Acompanhamentos</TabsTrigger><TabsTrigger value="exams"><FileHeart className="w-4 h-4 mr-2"/>Exames</TabsTrigger></>)}
                {linkedPersonal && (<><TabsTrigger value="training"><Dumbbell className="w-4 h-4 mr-2"/>Treino</TabsTrigger><TabsTrigger value="training_history"><BookOpen className="w-4 h-4 mr-2"/>Histórico</TabsTrigger></>)}
              </TabsList>
              {linkedNutritionist && (<>
                <TabsContent value="nutrition"><div className="max-h-[600px] overflow-y-auto pr-2"><ConsultationHistory consultations={userConsultations} userType="patient" /></div></TabsContent>
                <TabsContent value="meal_plan"><div className="max-h-[600px] overflow-y-auto pr-2"><MealPlanView plans={userMealPlans} /></div></TabsContent>
                <TabsContent value="followUpsPatient"><div className="max-h-[600px] overflow-y-auto pr-2"><PatientFollowUpList requests={userFollowUpRequests} forms={followUpForms} onSubmitResponse={submitFollowUpResponse} userAccounts={userAccounts} supabase={supabase} /></div></TabsContent>
                <TabsContent value="exams"><Card><CardHeader><CardTitle>Seus Exames</CardTitle></CardHeader><CardContent className="space-y-3">{userPatientExams.length > 0 ? (userPatientExams.map(exam => (<div key={exam.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-md"><div><p className="font-semibold">{exam.exam_name}</p><p className="text-xs text-gray-500">Enviado em {new Date(exam.created_at).toLocaleDateString('pt-BR')}</p></div><Button variant="outline" size="sm" onClick={() => handleDownloadExam(exam.file_path)}><Download className="w-4 h-4 mr-2" />Baixar</Button></div>))) : (<p className="text-center py-6">Nenhum exame.</p>)}</CardContent></Card></TabsContent>
              </>)}
              {linkedPersonal && (<>
                <TabsContent value="training">{userTrainingPlans.length > 0 ? <TrainingPlanView plan={userTrainingPlans[0]} exercisesList={exercises} onStartWorkout={handleStartWorkout} /> : <Card><CardContent className="p-6 text-center">Nenhum plano de treino ativo.</CardContent></Card>}</TabsContent>
                <TabsContent value="training_history"><div className="max-h-[600px] overflow-y-auto pr-2"><WorkoutHistory sessions={workoutSessions.filter(s => s.patient_id === user.id)} /></div></TabsContent>
              </>)}
            </Tabs>
          ) : ( <Card><CardContent className="p-12 text-center"><Users className="mx-auto h-12 w-12 text-gray-400 mb-4" /><h3 className="text-lg">Bem-vindo(a)!</h3><p className="text-gray-500 mt-1">Vincule-se a um profissional para começar.</p></CardContent></Card> )}
        </motion.div>
        
        {/* MODAL DE REGISTRO DE TREINO - CÓDIGO CORRIGIDO ABAIXO */}
        <Dialog open={!!workoutToLog} onOpenChange={(isOpen) => !isOpen && setWorkoutToLog(null)}>
          {/* MODIFICAÇÃO 1: Adicionadas classes para altura máxima e layout flexível */}
          <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
            {/* MODIFICAÇÃO 2: Adicionado padding ao header para manter o espaçamento */}
            <DialogHeader className="p-6">
              <DialogTitle>Registrar Treino</DialogTitle>
              <DialogDescription>{workoutToLog?.name}</DialogDescription>
            </DialogHeader>

            {/* MODIFICAÇÃO 3: Adicionada uma div com overflow-y-auto para criar a área rolável */}
            <div className="overflow-y-auto">
              <WorkoutLog 
                plan={userTrainingPlans[0]} 
                workoutDayData={workoutToLog} 
                exercisesList={exercises} 
                onLogWorkout={handleFinishWorkout} 
                onCancel={() => setWorkoutToLog(null)} 
                workoutHistory={workoutSessions.filter(s => s.plan_id === userTrainingPlans[0]?.id && s.patient_id === user.id)} 
              />
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showLinkProfessionalModal} onOpenChange={(isOpen) => { if (!isOpen) {setShowLinkProfessionalModal(false); setProfCode(''); setFoundProfessional(null);} }}><DialogContent><DialogHeader><DialogTitle>Vincular a um Profissional</DialogTitle><DialogDescription>Insira o código de 4 dígitos.</DialogDescription></DialogHeader><div className="py-4 space-y-4"><div className="space-y-2"><Label htmlFor="prof-code">Código</Label><div className="flex items-center space-x-2"><Input id="prof-code" value={profCode} onChange={(e) => setProfCode(e.target.value)} maxLength={4} placeholder="1234" disabled={!!foundProfessional} /><Button onClick={handleCheckCode} disabled={profCode.length !== 4 || isCheckingCode || !!foundProfessional}>{isCheckingCode ? "..." : "Verificar"}</Button></div></div>{foundProfessional && (<motion.div initial={{opacity: 0}} animate={{opacity: 1}} className="p-4 bg-green-50 rounded-lg text-center"><CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" /><p className="text-sm">Profissional encontrado:</p><p className="font-bold text-lg">{foundProfessional.name} ({foundProfessional.type === 'nutritionist' ? 'Nutri' : 'Personal'})</p></motion.div>)}</div><DialogFooter><DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose><Button onClick={handleConfirmLink} disabled={!foundProfessional || isLinking}>{isLinking ? "Vinculando..." : "Confirmar Vínculo"}</Button></DialogFooter></DialogContent></Dialog>
      </div>
    </div>
  );
};

export default Dashboard;
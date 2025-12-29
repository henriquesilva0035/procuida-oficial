// src/components/PatientProfile.jsx - VERSÃO FINAL E CORRIGIDA

import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, ArrowLeft, Plus, Trash2, Send, TrendingUp, TrendingDown, Paperclip, Download } from 'lucide-react';
import ConsultationHistory from '@/components/ConsultationHistory';
import ConsultationForm from '@/components/ConsultationForm';
import { toast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PatientFollowUpList from '@/components/PatientFollowUpList';
import { supabase } from '@/lib/supabaseClient';
import MealPlanForm from './MealPlanForm'; 
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const PatientProfile = (props) => {
  const { 
    patient, nutritionist, onBack, onLogout, addConsultation,
    addPatientExam, addMealPlan, mealPlans = [], deleteMealPlan,
    consultations = [], followUpForms = [], sendFollowUpRequest,
    followUpRequests = [], userAccounts = [] 
  } = props;
  
  if (!patient) return null;

  const [showConsultationForm, setShowConsultationForm] = useState(false);
  const [showMealPlanForm, setShowMealPlanForm] = useState(false);
  const [showSendFollowUpDialog, setShowSendFollowUpDialog] = useState(false);
  const [selectedFormId, setSelectedFormId] = useState('');
  const [examName, setExamName] = useState('');
  const [examFile, setExamFile] = useState(null);
  const [isUploadingExam, setIsUploadingExam] = useState(false);
  const [exams, setExams] = useState([]);
  const [loadingExams, setLoadingExams] = useState(true);
  const [fileInputKey, setFileInputKey] = useState(Date.now());

  useEffect(() => {
    const fetchExams = async () => {
      if (!patient.id) return;
      setLoadingExams(true);
      try {
        const { data, error } = await supabase.from('patient_exams').select('*').eq('patient_id', patient.id).order('created_at', { ascending: false });
        if (error) throw error;
        setExams(data || []);
      } catch (error) { toast({ title: "Erro", description: "Não foi possível carregar os exames.", variant: "destructive" });
      } finally { setLoadingExams(false); }
    };
    fetchExams();
  }, [patient.id]);

  const handleExamUpload = async () => {
    if (!examName || !examFile) {
      toast({ title: "Atenção", description: "Preencha o nome do exame e selecione um arquivo."});
      return;
    }
    setIsUploadingExam(true);
    const success = await addPatientExam({ examName, examFile, patientId: patient.id, nutritionistId: nutritionist.id });
    if (success) {
      setExamName(''); setExamFile(null); setFileInputKey(Date.now());
      const { data } = await supabase.from('patient_exams').select('*').eq('patient_id', patient.id).order('created_at', { ascending: false });
      setExams(data || []);
    }
    setIsUploadingExam(false);
  };
  
  const handleDownloadExam = async (filePath) => {
    try {
      const { data, error } = await supabase.storage.from('patient-exams').createSignedUrl(filePath, 60);
      if (error) throw error;
      window.open(data.signedUrl, '_blank');
    } catch (error) { toast({ title: "Erro", description: "Não foi possível gerar o link para o exame.", variant: "destructive" }); }
  };

  const patientConsultations = useMemo(() => consultations.filter(c => c.patient_id === patient.id && c.nutritionist_id === nutritionist.id).sort((a,b) => new Date(b.date) - new Date(a.date)), [consultations, patient.id, nutritionist.id]);
  const patientSpecificFollowUpRequests = useMemo(() => followUpRequests.filter(req => req.patient_id === patient.id && req.nutritionist_id === nutritionist.id).sort((a,b) => new Date(b.sent_at) - new Date(a.sent_at)), [followUpRequests, patient.id, nutritionist.id]);
  const patientMealPlans = useMemo(() => mealPlans.filter(p => p.patient_id === patient.id && p.nutritionist_id === nutritionist.id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)), [mealPlans, patient.id, nutritionist.id]);
  
  const evolution = useMemo(() => {
    if (!patientConsultations || patientConsultations.length < 2) return null;
    const latest = patientConsultations[0];
    const first = patientConsultations[patientConsultations.length - 1];
    if (!first?.measurements?.weight || !latest?.measurements?.weight) return null;
    const initialWeight = parseFloat(first.measurements.weight);
    const currentWeight = parseFloat(latest.measurements.weight);
    if(isNaN(initialWeight) || isNaN(currentWeight)) return null;
    const weightDiff = currentWeight - initialWeight;
    return { initialWeight, currentWeight, weightDiff, firstDate: first.date, lastDate: latest.date };
  }, [patientConsultations]);
  
  const handleSendFollowUp = async () => {
    if (!selectedFormId) {
      toast({ title: "Erro", description: "Selecione um formulário para enviar.", variant: "destructive" });
      return;
    }
    const success = await sendFollowUpRequest({
      formId: selectedFormId,
      patientId: patient.id,
      nutritionistId: nutritionist.id
    });
    if (success) {
      toast({ title: "Sucesso!", description: "Formulário de acompanhamento enviado." });
      setShowSendFollowUpDialog(false);
      setSelectedFormId('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm border-b"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex justify-between items-center h-16"><div className="flex items-center space-x-2"><Button variant="ghost" size="icon" onClick={onBack}> <ArrowLeft className="w-5 h-5" /> </Button><span className="text-xl font-bold">Perfil do Paciente</span></div><div className="flex items-center space-x-4"><Avatar><AvatarImage src={nutritionist?.avatar} alt={nutritionist?.name} /><AvatarFallback>{nutritionist?.name?.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar><Button variant="ghost" size="sm" onClick={onLogout}> <LogOut className="w-4 h-4" /> </Button></div></div></div></header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 p-6 bg-white rounded-xl shadow-lg flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 md:space-x-6">
          <div className="flex items-center space-x-4">
            <Avatar className="w-20 h-20 border-4 border-green-500">
              {/* ✅ CORREÇÃO APLICADA AQUI */}
              <AvatarImage src={patient.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(patient.name)}&background=22c55e&color=fff`} alt={patient.name} />
              <AvatarFallback className="text-2xl">{patient.name.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{patient.name}</h1>
              <p className="text-gray-600 text-sm mt-1">Email: {patient.email || 'Não cadastrado'}</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button className="bg-orange-500 hover:bg-orange-600 text-white" onClick={() => setShowMealPlanForm(true)}>Plano Alimentar</Button>
            <Button onClick={() => setShowConsultationForm(true)} className="bg-green-600 hover:bg-green-700 text-white"> <Plus className="w-5 h-5 mr-2" /> Nova Consulta </Button>
            <Dialog open={showSendFollowUpDialog} onOpenChange={setShowSendFollowUpDialog}>
              <DialogTrigger asChild><Button variant="outline"><Send className="w-4 h-4 mr-2" /> Acompanhamento</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Enviar Acompanhamento</DialogTitle><DialogDescription>Selecione um formulário para {patient.name}.</DialogDescription></DialogHeader>
                <div className="py-4"><Select value={selectedFormId} onValueChange={setSelectedFormId}><SelectTrigger><SelectValue placeholder="Selecione um formulário" /></SelectTrigger><SelectContent>{followUpForms.length > 0 ? followUpForms.map(form => (<SelectItem key={form.id} value={form.id}>{form.title}</SelectItem>)) : <p className="p-2 text-sm text-gray-500">Nenhum formulário.</p>}</SelectContent></Select></div>
                <DialogFooter><DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose><Button onClick={handleSendFollowUp} disabled={!selectedFormId}>Enviar</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>
        
        {evolution && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8"><Card className="shadow-lg"><CardHeader><CardTitle className="text-xl text-indigo-700">Resumo da Evolução</CardTitle><CardDescription>Comparativo entre a primeira ({new Date(evolution.firstDate).toLocaleDateString('pt-BR')}) e a última ({new Date(evolution.lastDate).toLocaleDateString('pt-BR')}) consulta.</CardDescription></CardHeader><CardContent><div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-center"><div className="space-y-2"><p className="text-sm font-medium text-gray-500">Peso Inicial</p><div className="p-3 bg-gray-100 rounded-lg"><p className="text-2xl font-bold">{evolution.initialWeight.toFixed(1)} kg</p></div></div><div className="space-y-2"><p className="text-sm font-medium text-gray-500">Variação Total</p><div className="p-3"><div className="flex items-center justify-center space-x-2">{evolution.weightDiff === 0 ? null : evolution.weightDiff < 0 ? <TrendingDown className="w-8 h-8 text-green-500"/> : <TrendingUp className="w-8 h-8 text-red-500"/>}<p className={`text-3xl font-bold ${evolution.weightDiff < 0 ? 'text-green-600' : 'text-red-600'}`}>{evolution.weightDiff > 0 ? '+' : ''}{evolution.weightDiff.toFixed(1).replace('.0','')} kg</p></div></div></div><div className="space-y-2"><p className="text-sm font-medium text-gray-500">Peso Atual</p><div className="p-3 bg-blue-50 rounded-lg border border-blue-200"><p className="text-2xl font-bold text-blue-600">{evolution.currentWeight.toFixed(1)} kg</p></div></div></div></CardContent></Card>
            </motion.div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="space-y-6">
                <motion.div><Card><CardHeader><CardTitle>Planos Alimentares</CardTitle></CardHeader><CardContent className="max-h-96 overflow-y-auto pr-2">{patientMealPlans.length > 0 ? (<Accordion type="single" collapsible>{patientMealPlans.map(plan => (<AccordionItem value={plan.id} key={plan.id}><div className="flex items-center border-b"><AccordionTrigger className="flex-1 hover:no-underline py-3 text-left"><p className="font-semibold">{plan.plan_name}</p><p className="text-xs text-gray-500">Criado em: {new Date(plan.created_at).toLocaleDateString('pt-BR')}</p></AccordionTrigger><AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-100 shrink-0"><Trash2 className="w-4 h-4" /></Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle><AlertDialogDescription>Deseja apagar o plano "{plan.plan_name}"?</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => deleteMealPlan(plan.id)}>Excluir</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div><AccordionContent><div className="pt-2 pb-4 space-y-2 pl-2">{(plan.schedule || []).map(meal => (<div key={meal.id}><h4 className="font-semibold text-sm text-green-700 mb-1">{meal.name} ({meal.time})</h4>{meal.foods.map(food => (<div key={food.id} className="flex justify-between items-center text-sm ml-4 p-1"><span>{food.name}</span><span className="text-gray-500">{food.quantity}</span></div>))}</div>))}</div></AccordionContent></AccordionItem>))}</Accordion>) : ( <p className="text-center text-gray-500 py-4">Nenhum plano alimentar.</p> )}</CardContent></Card></motion.div>
                <motion.div><Card><CardHeader><CardTitle>Exames do Paciente</CardTitle></CardHeader><CardContent><div className="space-y-2 border-b pb-4 mb-4 max-h-60 overflow-y-auto pr-2">{loadingExams ? <p>Carregando...</p> : exams.length > 0 ? (exams.map(exam => (<div key={exam.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-md"><div><p className="font-medium text-sm">{exam.exam_name}</p><p className="text-xs text-gray-500">Anexado em: {new Date(exam.created_at).toLocaleDateString('pt-BR')}</p></div><Button variant="ghost" size="icon" onClick={() => handleDownloadExam(exam.file_path)}><Download className="w-4 h-4" /></Button></div>))) : <p className="text-center text-sm">Nenhum exame.</p>}</div><div className="space-y-3 mt-2"><Label className="font-semibold">Anexar Novo Exame</Label><div className="flex items-center gap-2"><Input placeholder="Nome do Exame" value={examName} onChange={(e) => setExamName(e.target.value)} disabled={isUploadingExam} /><Button onClick={handleExamUpload} disabled={isUploadingExam || !examFile}><Paperclip className="w-4 h-4 mr-2" />{isUploadingExam ? 'Enviando...' : 'Anexar'}</Button></div><Input type="file" className="text-xs" key={fileInputKey} onChange={(e) => setExamFile(e.target.files ? e.target.files[0] : null)} disabled={isUploadingExam} /></div></CardContent></Card></motion.div>
            </div>
            <div className="space-y-6">
                <motion.div><Card><CardHeader><CardTitle>Histórico de Consultas</CardTitle></CardHeader><CardContent className="max-h-[500px] overflow-y-auto pr-2"><ConsultationHistory consultations={patientConsultations} userType="nutritionist_viewing_patient" /></CardContent></Card></motion.div>
                <motion.div><Card><CardHeader><CardTitle>Acompanhamentos</CardTitle></CardHeader><CardContent className="max-h-96 overflow-y-auto pr-2"><PatientFollowUpList requests={patientSpecificFollowUpRequests} forms={followUpForms} isNutritionistView={true} userAccounts={userAccounts}/></CardContent></Card></motion.div>
            </div>
        </div>
        {showConsultationForm && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"><motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"><div className="p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-xl font-semibold">Nova Consulta para {patient.name}</h2><Button variant="ghost" size="sm" onClick={() => setShowConsultationForm(false)}>×</Button></div><ConsultationForm onSubmit={(data) => addConsultation({...data, patientId: patient.id, patientName: patient.name}).then(ok => ok && setShowConsultationForm(false))} patients={[]} currentPatientId={patient.id}/></div></motion.div></div>)}
        {showMealPlanForm && (<div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"><motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col"><div className="p-6 border-b"><h2 className="text-xl font-semibold">Criar Plano Alimentar para {patient.name}</h2></div><div className="overflow-y-auto p-6"><MealPlanForm patient={patient} onSubmit={addMealPlan} onCancel={() => setShowMealPlanForm(false)}/></div></motion.div></div>)}
      </main>
    </div>
  );
};

export default PatientProfile;
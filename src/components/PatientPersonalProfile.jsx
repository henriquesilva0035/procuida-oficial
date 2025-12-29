// src/components/PatientPersonalProfile.jsx

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
// ✅ ALTERAÇÃO: Importando novos ícones (Copy, PlusCircle)
import { LogOut, ArrowLeft, Plus, Dumbbell, ListChecks, BookOpen, Trash2, ChevronDown, ChevronUp, Copy, PlusCircle } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import TrainingPlanForm from '@/components/TrainingPlanForm';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import WorkoutHistory from './WorkoutHistory';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
// ✅ ALTERAÇÃO: Importando o Dialog para o novo modal
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const PatientPersonalProfile = ({
    patient,
    personal,
    onBack,
    onLogout,
    addTrainingPlan,
    trainingPlans,
    exercises,
    workoutSessions = [],
    deleteTrainingPlan,
    // ✅ ALTERAÇÃO: Recebendo as novas props
    planTemplates = [],
    assignTemplateToPatient
}) => {
  const [showTrainingPlanForm, setShowTrainingPlanForm] = useState(false);
  const [showAllPlans, setShowAllPlans] = useState(false);
  // ✅ ALTERAÇÃO: Novos estados para controlar o modal de seleção
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  const patientTrainingPlans = trainingPlans
    .filter(tp => tp.patient_id === patient.id && tp.personal_id === personal.id)
    .sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

  const patientWorkoutSessions = workoutSessions
    .filter(ws => ws.patient_id === patient.id)
    .sort((a,b) => new Date(b.completed_at || b.created_at) - new Date(a.completed_at || a.created_at));

  const handleAddTrainingPlanForPatient = async (planData) => {
    const success = await addTrainingPlan({
      ...planData,
      patient_id: patient.id,
      patient_name: patient.name,
    });
    if (success) {
        setShowTrainingPlanForm(false);
    }
    return success;
  };

  const handleDeleteTrainingPlan = async (planId) => {
    await deleteTrainingPlan(planId);
  };

  // ✅ ALTERAÇÃO: Nova função para lidar com a atribuição do modelo
  const handleAssignTemplate = async (templateId) => {
    setIsAssigning(true);
    const success = await assignTemplateToPatient(templateId, patient.id);
    if (success) {
        toast({ title: "Plano Atribuído!", description: `O plano modelo foi copiado para ${patient.name}.` });
        setIsPlanModalOpen(false);
    }
    setIsAssigning(false);
  };

  const latestPlan = patientTrainingPlans.length > 0 ? patientTrainingPlans[0] : null;
  const visiblePlans = showAllPlans ? patientTrainingPlans : patientTrainingPlans.slice(0, 3);
  const hiddenPlansCount = patientTrainingPlans.length - 3;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-indigo-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon" onClick={onBack}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <span className="text-xl font-bold text-gradient-blue">Perfil do Aluno</span>
            </div>
            <div className="flex items-center space-x-4">
              <Avatar>
                <AvatarImage src={personal.avatar} alt={personal.name} />
                <AvatarFallback>{personal.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={onLogout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-6 bg-white rounded-xl shadow-lg flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 md:space-x-6"
        >
          <div className="flex items-center space-x-4">
            <Avatar className="w-20 h-20 border-4 border-blue-500">
              <AvatarImage src={patient.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(patient.name)}&background=3b82f6&color=fff`} alt={patient.name} />
              <AvatarFallback className="text-2xl">{patient.name.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{patient.name}</h1>
              <p className="text-gray-600">Email: {patient.email || 'Não cadastrado'}</p>
            </div>
          </div>
          {/* ✅ ALTERAÇÃO: Botão agora abre o modal de seleção */}
          <Button
            onClick={() => setIsPlanModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-5 h-5 mr-2" />
            Novo Plano de Treino
          </Button>
        </motion.div>

        {latestPlan && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
              <Card className="card-hover">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Plano de Treino Atual</CardTitle>
                  <Dumbbell className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{latestPlan.plan_name}</div>
                  <p className="text-xs text-muted-foreground">Criado em: {new Date(latestPlan.created_at).toLocaleDateString('pt-BR')}</p>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
              <Card className="card-hover">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Planos</CardTitle>
                  <ListChecks className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{patientTrainingPlans.length}</div>
                  <p className="text-xs text-muted-foreground">Planos de treino registrados</p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">Planos de Treino</CardTitle>
                  <CardDescription>Clique em um plano para ver os detalhes.</CardDescription>
                </CardHeader>
                <CardContent>
                    {patientTrainingPlans.length > 0 ? (
                        <Accordion type="single" collapsible className="w-full">
                          {visiblePlans.map(plan => (
                            <AccordionItem value={plan.id} key={plan.id}>
                              <div className="flex items-center border-b">
                                <AccordionTrigger className="flex-1 hover:no-underline py-4">
                                    <div className="text-left">
                                      <p className="font-semibold text-base text-blue-800">{plan.plan_name}</p>
                                      <p className="text-xs text-gray-500">
                                        Criado em: {new Date(plan.created_at).toLocaleDateString('pt-BR')}
                                      </p>
                                    </div>
                                </AccordionTrigger>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-red-500 hover:bg-red-100 shrink-0"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Tem certeza que deseja apagar o plano "{plan.plan_name}"? Esta ação não pode ser desfeita.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteTrainingPlan(plan.id)}>Excluir</AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                              <AccordionContent>
                                 <div className="p-4 bg-slate-50 rounded-md space-y-4">
                                  {Object.entries(plan.schedule || {}).filter(([_, dayData]) => dayData.exercises && dayData.exercises.length > 0)
                                    .map(([dayKey, dayData]) => (
                                    <div key={dayKey}>
                                      <h3 className="text-md font-semibold text-indigo-700 mb-2 border-b border-indigo-100 pb-1">
                                        {dayData.name}
                                      </h3>
                                      <ul className="space-y-2">
                                        {dayData.exercises.map((ex, index) => {
                                          const exerciseDetails = exercises.find(e => e.id === ex.exerciseId);
                                          return (
                                            <li key={index} className="p-2 bg-white rounded shadow-sm text-xs">
                                              <div className="flex items-center justify-between">
                                                <h4 className="font-medium text-slate-800">{ex.name || exerciseDetails?.name || 'Exercício'}</h4>
                                                {exerciseDetails?.muscleGroup && <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full">{exerciseDetails.muscleGroup}</span>}
                                              </div>
                                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-2 mt-1 text-slate-600">
                                                <p><strong>Séries:</strong> {ex.sets}</p>
                                                <p><strong>Reps:</strong> {ex.reps}</p>
                                                <p><strong>Descanso:</strong> {ex.rest}</p>
                                                {ex.weight && <p><strong>Carga/Obs:</strong> {ex.weight}</p>}
                                              </div>
                                            </li>
                                          );
                                        })}
                                      </ul>
                                    </div>
                                  ))}
                                 </div>
                              </AccordionContent>
                            </AccordionItem>
                          ))}
                        </Accordion>
                    ) : (
                        <p className="text-center text-gray-500 py-6">Nenhum plano de treino encontrado para este aluno.</p>
                    )}
                </CardContent>
              </Card>

              {hiddenPlansCount > 0 && (
                <Button variant="outline" className="w-full" onClick={() => setShowAllPlans(!showAllPlans)}>
                  {showAllPlans ? (
                    <>
                      <ChevronUp className="w-4 h-4 mr-2" />
                      Mostrar Menos
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4 mr-2" />
                      Mostrar mais {hiddenPlansCount} plano(s)
                    </>
                  )}
                </Button>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
                <WorkoutHistory sessions={patientWorkoutSessions} />
            </motion.div>
        </div>
      </div>

      {showTrainingPlanForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Novo Plano de Treino para {patient.name}</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTrainingPlanForm(false)}
                >
                  ×
                </Button>
              </div>
              <TrainingPlanForm
                onSubmit={handleAddTrainingPlanForPatient}
                students={[{id: patient.id, name: patient.name}]}
                exercises={exercises}
                currentPatientId={patient.id}
                currentPatientName={patient.name}
                currentUser={personal}
              />
            </div>
          </motion.div>
        </div>
      )}
      
      {/* ✅ ALTERAÇÃO: NOVO MODAL PARA SELECIONAR TIPO DE PLANO */}
      <Dialog open={isPlanModalOpen} onOpenChange={setIsPlanModalOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Adicionar Plano para {patient.name}</DialogTitle>
                <DialogDescription>
                    Escolha criar um plano do zero ou usar um modelo pré-definido.
                </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
                <Button
                    className="w-full h-20 text-left flex justify-start items-center"
                    variant="outline"
                    onClick={() => {
                        setShowTrainingPlanForm(true);
                        setIsPlanModalOpen(false);
                    }}
                >
                    <PlusCircle className="w-8 h-8 mr-4 text-blue-600"/>
                    <div>
                        <p className="font-semibold">Criar Plano Personalizado</p>
                        <p className="text-xs text-muted-foreground">Montar um treino específico para este aluno.</p>
                    </div>
                </Button>

                <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3 text-center sm:text-left">Ou use um Plano Modelo</h4>
                    <div className="max-h-48 overflow-y-auto space-y-2 p-1 -mr-2 pr-2">
                        {planTemplates.length > 0 ? planTemplates.map(template => (
                            <div key={template.id} className="flex items-center justify-between p-3 border rounded-md bg-slate-50 hover:bg-slate-100">
                                <p className="font-medium text-sm text-slate-800">{template.plan_name}</p>
                                <Button size="sm" onClick={() => handleAssignTemplate(template.id)} disabled={isAssigning} className="bg-blue-600 hover:bg-blue-700">
                                    <Copy className="w-4 h-4 mr-2"/>
                                    {isAssigning ? '...' : 'Usar'}
                                </Button>
                            </div>
                        )) : (
                            <p className="text-center text-sm text-gray-400 py-4">Nenhum plano modelo criado ainda.</p>
                        )}
                    </div>
                </div>
            </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PatientPersonalProfile;
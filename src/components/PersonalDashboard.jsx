// src/components/PersonalDashboard.jsx

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dumbbell, Users, Plus, Activity, ListChecks, ClipboardCopy, BookOpen, BookCopy } from 'lucide-react';
import PatientList from '@/components/PatientList';
import TrainingPlanForm from '@/components/TrainingPlanForm';
import ExerciseForm from '@/components/ExerciseForm';
import ExerciseList from '@/components/ExerciseList';
import { supabase } from '@/lib/supabaseClient';
import { toast } from '@/components/ui/use-toast';
import PatientPersonalProfile from './PatientPersonalProfile';
import AllStudentsWorkoutHistory from './AllStudentsWorkoutHistory';
import PlanTemplateManager from './PlanTemplateManager';

// ✅ REMOVIDO: O componente DashboardHeader foi completamente removido daqui.

const StatCard = ({ title, value, icon, delay }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 xl:w-1/5 flex-grow">
    <Card className="card-hover shadow-lg border border-blue-50 h-full">
      <CardContent className="p-5 h-full">
        <div className="flex items-center justify-between h-full">
          <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{String(value)}</p>
          </div>
          <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center text-blue-600 shrink-0">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

const ReferralCodeCard = ({ code, delay }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast({ title: "Código Copiado!", description: "Você pode compartilhar este código." });
  };
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="w-full sm:w-1/2 md:w-1/3 lg:w-1/4 xl:w-1/5 flex-grow">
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

const PersonalDashboard = ({
  user,
  onLogout,
  trainingPlans,
  addTrainingPlan,
  exercises,
  addExercise,
  updateExercise,
  deleteExercise,
  checkPatientByCpf,
  logoUrl,
  workoutSessions,
  deleteTrainingPlan,
  assignTemplateToPatient
}) => {
  const [activeTab, setActiveTab] = useState("students");
  const [showExerciseForm, setShowExerciseForm] = useState(false);
  const [viewingPatient, setViewingPatient] = useState(null);
  const [editingExercise, setEditingExercise] = useState(null);
  const [myStudents, setMyStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  
  useEffect(() => {
    const fetchPersonalData = async () => {
      if (!user?.id) return;
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('user_accounts')
          .select('*')
          .eq('personal_id', user.id)
          .eq('type', 'patient');
        
        if (error) throw error;
        setMyStudents(data || []);
      } catch (error) {
        toast({ title: "Erro ao buscar alunos", description: error.message, variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };
    fetchPersonalData();
  }, [user.id, supabase]);

  const myTrainingPlans = trainingPlans.filter(tp => tp.personal_id === user.id);
  const myExercises = exercises.filter(ex => ex.created_by === user.id || ex.is_global);
  const planTemplates = myTrainingPlans.filter(plan => plan.is_template);

  const stats = {
    totalStudents: myStudents.length,
    totalPlans: myTrainingPlans.length,
    totalExercises: myExercises.length,
  };
  
  const handleSubmitExercise = async (exerciseData) => {
    let success;
    if (editingExercise) {
      success = await updateExercise(editingExercise.id, exerciseData);
    } else {
      success = await addExercise(exerciseData);
    }

    if (success) {
       setShowExerciseForm(false);
       setEditingExercise(null);
       setActiveTab("exercises");
    }
  };


  const handleAddTemplatePlan = async (planData) => {
    const success = await addTrainingPlan({
      ...planData,
      is_template: true, // Marcamos que este plano é um modelo
    });
    if (success) {
        setShowTemplateForm(false);
    }
    return success;
  };


  const handleEditExercise = (exercise) => {
    setEditingExercise(exercise);
    setShowExerciseForm(true);
  };
  
  const handleCancelForm = () => {
    setShowExerciseForm(false);
    setEditingExercise(null);
  };
  
  const handleTabChange = (value) => {
    setActiveTab(value);
    setShowExerciseForm(false);
    setShowTemplateForm(false);
    setEditingExercise(null);
  }

  const commonTabsProps = "data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md text-gray-600 hover:bg-blue-50 transition-all duration-200";

  if (viewingPatient) {
    return (
      <PatientPersonalProfile 
        patient={viewingPatient}
        personal={user}
        onBack={() => setViewingPatient(null)}
        onLogout={onLogout}
        addTrainingPlan={addTrainingPlan}
        trainingPlans={myTrainingPlans.filter(p => p.patient_id === viewingPatient.id)}
        exercises={myExercises}
        workoutSessions={workoutSessions}
        deleteTrainingPlan={deleteTrainingPlan}
        planTemplates={planTemplates}
        assignTemplateToPatient={assignTemplateToPatient}
      />
    )
  }

  return (
    // ✅ CORREÇÃO: Removida a <div> principal e o <DashboardHeader />
    <>
      <div className="flex flex-wrap gap-6 mb-8">
        {user.referral_code_personal && <ReferralCodeCard code={user.referral_code_personal} delay={0.1}/>}
        <StatCard title="Total de Alunos" value={stats.totalStudents} icon={<Users />} delay={0.2} />
        <StatCard title="Planos Criados" value={stats.totalPlans} icon={<ListChecks />} delay={0.3} />
        <StatCard title="Exercícios Cadastrados" value={stats.totalExercises} icon={<Activity />} delay={0.4} />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <TabsList className="grid w-full sm:max-w-none grid-cols-4 rounded-lg p-1 bg-white shadow">
              <TabsTrigger value="students" className={commonTabsProps}><Users className="w-4 h-4 mr-2" />Alunos</TabsTrigger>
              <TabsTrigger value="templates" className={commonTabsProps}><BookCopy className="w-4 h-4 mr-2" />Planos Modelo</TabsTrigger>
              <TabsTrigger value="exercises" className={commonTabsProps}><Dumbbell className="w-4 h-4 mr-2" />Exercícios</TabsTrigger>
              <TabsTrigger value="history" className={commonTabsProps}><BookOpen className="w-4 h-4 mr-2" />Histórico</TabsTrigger>
            </TabsList>
            {activeTab === 'exercises' && !showExerciseForm && (
              <Button
                onClick={() => setShowExerciseForm(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto shadow-md transition-transform hover:scale-105"
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Exercício
              </Button>
            )}
          </div>

          {isLoading ? (
            <Card><CardContent className="p-8 text-center text-gray-500">Carregando dados...</CardContent></Card>
          ) : (
            <>
              <TabsContent value="students">
                <PatientList
                  trainingPlans={myTrainingPlans}
                  patients={myStudents}
                  onViewPatientProfile={setViewingPatient}
                  currentUserProfessionalId={user.id}
                  professionalType="personal_trainer"
                />
              </TabsContent>
              
              <TabsContent value="templates">
                  {showTemplateForm ? (
                      <TrainingPlanForm 
                          isTemplateMode={true} 
                          onSubmit={handleAddTemplatePlan}
                          exercises={myExercises}
                          currentUser={user}
                      />
                  ) : (
                      <PlanTemplateManager 
                          templates={planTemplates}
                          onAddNew={() => setShowTemplateForm(true)}
                          onDelete={deleteTrainingPlan}
                      />
                  )}
              </TabsContent>

              <TabsContent value="exercises">
                {showExerciseForm ? (
                  <ExerciseForm 
                    onSubmit={handleSubmitExercise} 
                    initialData={editingExercise}
                    onCancel={handleCancelForm}
                  />
                ) : (
                  <ExerciseList 
                    exercises={myExercises} 
                    onEdit={handleEditExercise}
                    onDelete={deleteExercise}
                  />
                )}
              </TabsContent>

              <TabsContent value="history">
                  <AllStudentsWorkoutHistory 
                      sessions={workoutSessions.filter(ws => myStudents.some(student => student.id === ws.patient_id))}
                      students={myStudents}
                  />
              </TabsContent>
            </>
          )}
        </Tabs>
      </motion.div>
    </>
  );
};

export default PersonalDashboard;
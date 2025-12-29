// src/hooks/useDataManagement.js - VERSÃO FINAL E COMPLETA

import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

export const useDataManagement = (supabase, toast, currentUser, dataStates, setUser) => {
  const {
    setUserAccounts, setConsultations, setTrainingPlans, setExercises, 
    setWorkoutSessions, setFollowUpForms, setFollowUpRequests, setMealPlans,
  } = dataStates;

  // --- Funções de Plano Alimentar ---
  const addMealPlan = useCallback(async (planData) => {
    try {
      if (!currentUser?.id) throw new Error("Nutricionista não autenticado.");
      const newPlan = { id: uuidv4(), nutritionist_id: currentUser.id, ...planData };
      const { data, error } = await supabase.from('meal_plans').insert(newPlan).select().single();
      if (error) throw error;
      setMealPlans(prev => [data, ...prev].sort((a,b) => new Date(b.created_at) - new Date(a.created_at)));
      toast({ title: "Plano Salvo!", description: "O plano alimentar foi criado com sucesso." });
      return true;
    } catch (error) { toast({ title: "Erro ao Salvar Plano", description: error.message, variant: "destructive" }); return false; }
  }, [supabase, toast, currentUser, setMealPlans]);

  const deleteMealPlan = useCallback(async (planId) => {
    try {
      const { error } = await supabase.from('meal_plans').delete().eq('id', planId);
      if (error) throw error;
      setMealPlans(prev => prev.filter(plan => plan.id !== planId));
      toast({ title: "Plano Excluído!", description: "O plano alimentar foi removido." });
      return true;
    } catch (error) { toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" }); return false; }
  }, [supabase, toast, setMealPlans]);

  // --- Funções de Acompanhamento ---
  const createFollowUpForm = useCallback(async (formData) => {
    try {
      const newForm = { id: uuidv4(), nutritionist_id: currentUser.id, ...formData };
      const { data, error } = await supabase.from('follow_up_forms').insert(newForm).select().single();
      if (error) throw error;
      setFollowUpForms(prev => [data, ...prev]);
      toast({ title: "Formulário criado com sucesso!" });
      return true;
    } catch (error) { toast({ title: "Erro", description: "Não foi possível criar o formulário.", variant: "destructive" }); return false; }
  }, [supabase, toast, currentUser, setFollowUpForms]);

  const deleteFollowUpForm = useCallback(async (formId) => {
    try {
      const { error } = await supabase.from('follow_up_forms').delete().eq('id', formId);
      if (error) throw error;
      setFollowUpForms(prev => prev.filter(form => form.id !== formId));
      toast({ title: "Sucesso!", description: "O formulário foi apagado." });
      return true;
    } catch (error) { toast({ title: "Erro ao apagar", variant: "destructive" }); return false; }
  }, [supabase, toast, setFollowUpForms]);
  
  const sendFollowUpRequest = useCallback(async ({ formId, patientId, nutritionistId }) => {
    try {
      const newRequest = { id: uuidv4(), form_id: formId, patient_id: patientId, nutritionist_id: nutritionistId, status: 'pending', sent_at: new Date().toISOString() };
      const { data, error } = await supabase.from('follow_up_requests').insert(newRequest).select().single();
      if (error) throw error;
      setFollowUpRequests(prev => [data, ...prev]);
      return true;
    } catch (error) { toast({ title: "Erro", description: "Não foi possível enviar a solicitação.", variant: "destructive" }); return false; }
  }, [supabase, toast, setFollowUpRequests]);

  const submitFollowUpResponse = useCallback(async ({ requestId, answers, patientNotes }) => {
    try {
      const update = { answers, patient_notes: patientNotes, status: 'submitted', submitted_at: new Date().toISOString() };
      const { data, error } = await supabase.from('follow_up_requests').update(update).eq('id', requestId).select().single();
      if (error) throw error;
      setFollowUpRequests(prev => prev.map(req => req.id === requestId ? data : req));
      toast({ title: "Respostas enviadas com sucesso!" });
      return true;
    } catch (error) { toast({ title: "Erro ao enviar respostas", variant: "destructive" }); return false; }
  }, [supabase, toast, setFollowUpRequests]);
  

  const deleteFollowUpRequest = useCallback(async (requestId) => {
    try {
      const { error } = await supabase.from('follow_up_requests').delete().eq('id', requestId);
      if (error) throw error;
      setFollowUpRequests(prev => prev.filter(req => req.id !== requestId));
      toast({ title: "Solicitação Excluída!", description: "O acompanhamento foi removido da lista." });
      return true;
    } catch (error) {
      toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" });
      return false;
    }
  }, [supabase, toast, setFollowUpRequests]);



  // --- Funções de Plano de Treino e Exercícios ---
  const addTrainingPlan = useCallback(async (planData) => {
    try {
      if (!currentUser?.id) throw new Error("Usuário não autenticado.");
      const newPlan = { id: uuidv4(), personal_id: currentUser.id, is_template: planData.is_template || false, ...planData };
      const { data, error } = await supabase.from('training_plans').insert(newPlan).select().single();
      if (error) throw error;
      setTrainingPlans(prev => [data, ...prev]);
      toast({ title: "Plano de Treino Salvo!", description: `O plano para ${planData.patient_name} foi criado.` });
      return true;
    } catch (error) { toast({ title: "Erro ao criar plano", description: error.message, variant: "destructive" }); return false; }
  }, [supabase, toast, currentUser, setTrainingPlans]);

  const assignTemplateToPatient = useCallback(async (templateId, patientId) => {
    try {
      // 1. Encontrar o paciente para obter o nome
      const { data: patient, error: patientError } = await supabase.from('user_accounts').select('name').eq('id', patientId).single();
      if (patientError) throw new Error("Paciente não encontrado.");

      // 2. Encontrar o plano modelo
      const { data: template, error: templateError } = await supabase.from('training_plans').select('*').eq('id', templateId).single();
      if (templateError) throw new Error("Plano modelo não encontrado.");

      // 3. Criar a cópia do plano
      const newPlanForPatient = {
        ...template, // Copia todos os dados do modelo (nome, schedule, etc)
        id: uuidv4(), // Gera um novo ID único para o plano do aluno
        patient_id: patientId,
        patient_name: patient.name,
        is_template: false, // Este não é um modelo
        created_at: new Date().toISOString(), // Define a data de criação como agora
      };

      // 4. Salvar a cópia no banco de dados
      const { data: savedPlan, error: insertError } = await supabase.from('training_plans').insert(newPlanForPatient).select().single();
      if (insertError) throw insertError;

      // 5. Atualizar a lista de planos na tela
      setTrainingPlans(prev => [savedPlan, ...prev]);
      return true;

    } catch (error) {
      toast({ title: "Erro ao Atribuir", description: error.message, variant: "destructive" });
      return false;
    }
  }, [supabase, toast, setTrainingPlans]);
  
  const deleteTrainingPlan = useCallback(async (planId) => {
    try {
      const { error } = await supabase.from('training_plans').delete().eq('id', planId);
      if (error) throw error;
      setTrainingPlans(prev => prev.filter(plan => plan.id !== planId));
      return true;
    } catch (error) { return false; }
  }, [supabase, setTrainingPlans]);
  
  const logWorkoutSession = useCallback(async (workoutData) => {
    try {
      if (!currentUser?.id) throw new Error("Paciente não autenticado.");
      const newSession = { id: uuidv4(), patient_id: currentUser.id, completed_at: new Date().toISOString(), ...workoutData };
      const { data, error } = await supabase.from('workout_sessions').insert(newSession).select().single();
      if (error) throw error;
      setWorkoutSessions(prev => [data, ...prev]);
      return true;
    } catch (error) { return false; }
  }, [supabase, currentUser, setWorkoutSessions]);

  const addExercise = useCallback(async (exerciseData) => {
    try {
      const newExercise = { id: uuidv4(), created_by: currentUser.id, ...exerciseData };
      const { data, error } = await supabase.from('exercises').insert(newExercise).select().single();
      if (error) throw error;
      setExercises(prev => [data, ...prev]);
      return true;
    } catch (error) { return false; }
  }, [supabase, currentUser, setExercises]);
  
  const updateExercise = useCallback(async (exerciseId, exerciseData) => {
    try {
      const { data, error } = await supabase.from('exercises').update(exerciseData).eq('id', exerciseId).select().single();
      if (error) throw error;
      setExercises(prev => prev.map(ex => ex.id === exerciseId ? data : ex));
      return true;
    } catch (error) { return false; }
  }, [supabase, setExercises]);

  const deleteExercise = useCallback(async (exerciseId) => {
    try {
      const { error } = await supabase.from('exercises').delete().eq('id', exerciseId);
      if (error) throw error;
      setExercises(prev => prev.filter(ex => ex.id !== exerciseId));
      return true;
    } catch (error) { return false; }
  }, [supabase, setExercises]);

  // --- Funções Gerais ---
  const linkProfessional = useCallback(async (professional) => {
    if (!currentUser) return false;
    try {
      const updateData = professional.type === 'personal_trainer' ? { personal_id: professional.id } : { nutritionist_id: professional.id };
      const { data, error } = await supabase.from('user_accounts').update(updateData).eq('id', currentUser.id).select().single();
      if (error) throw error;
      setUserAccounts(prev => prev.map(acc => acc.id === currentUser.id ? data : acc));
      if (setUser) setUser(data);
      toast({ title: "Sucesso!", description: `Você foi vinculado a ${professional.name}.` });
      return true;
    } catch (error) { return false; }
  }, [supabase, toast, currentUser, setUserAccounts, setUser]);
  
  const addConsultation = useCallback(async (consultationData) => {
    try {
      const newConsultation = { id: `cons_${uuidv4().slice(0,8)}`, nutritionist_id: currentUser.id, date: new Date().toISOString(), ...consultationData };
      const { error } = await supabase.from('consultations').insert(newConsultation);
      if (error) throw error;
      setConsultations(prev => [newConsultation, ...prev].sort((a,b) => new Date(b.date) - new Date(a.date)));
      return true;
    } catch (error) { return false; }
  }, [supabase, currentUser, setConsultations]);

  const findProfessionalByCode = useCallback(async (code) => {
    try {
      // Usamos 'or' para procurar o código em qualquer uma das duas colunas
      const { data, error } = await supabase
        .from('user_accounts')
        .select('id, name, type, roles') // Selecionamos também as roles
        .or(`referral_code_nutri.eq.${code},referral_code_personal.eq.${code}`)
        .in('type', ['professional']) // Garante que só encontramos profissionais
        .single();

      if (error) return null;
      return data;
    } catch(error) { 
      console.error("Erro ao procurar código:", error);
      return null; 
    }
  }, [supabase]);
  const addPatientExam = useCallback(async ({ examName, examFile, patientId, nutritionistId }) => {
    try {
      const fileExt = examFile.name.split('.').pop();
      const fileName = `${uuidv4()}.${fileExt}`;
      const filePath = `${patientId}/${fileName}`;
      const { error: uploadError } = await supabase.storage.from('patient-exams').upload(filePath, examFile);
      if (uploadError) throw uploadError;
      const newExamRecord = { patient_id: patientId, nutritionist_id: nutritionistId, exam_name: examName, file_path: filePath };
      const { error: dbError } = await supabase.from('patient_exams').insert(newExamRecord);
      if (dbError) throw dbError;
      toast({ title: "Sucesso!", description: "Exame anexado." });
      return true;
    } catch (error) { return false; }
  }, [supabase, toast]);
  
  return { 
    addConsultation, linkProfessional, findProfessionalByCode, addPatientExam, 
    addMealPlan, deleteMealPlan, 
    addTrainingPlan, deleteTrainingPlan, 
    logWorkoutSession,
    addExercise, updateExercise, deleteExercise,
    createFollowUpForm, deleteFollowUpForm, assignTemplateToPatient, sendFollowUpRequest, 
    submitFollowUpResponse, deleteFollowUpRequest
  };
};
// src/hooks/useDataFetching.js

import { useState, useCallback } from 'react';

export const useDataFetching = (supabase, toast) => {
  const [consultations, setConsultations] = useState([]);
  const [trainingPlans, setTrainingPlans] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [workoutSessions, setWorkoutSessions] = useState([]);
  const [userAccounts, setUserAccounts] = useState([]);
  const [followUpForms, setFollowUpForms] = useState([]);
  const [followUpRequests, setFollowUpRequests] = useState([]);
  const [patientExams, setPatientExams] = useState([]);
  const [mealPlans, setMealPlans] = useState([]); // ✅ Adicionado estado para planos alimentares
  const [loading, setLoading] = useState(true);

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        accountsRes, consultationsRes, plansRes, exercisesRes,
        sessionsRes, followUpFormsRes, followUpRequestsRes,
        patientExamsRes, mealPlansRes // ✅ Adicionado fetch dos planos
      ] = await Promise.all([
        supabase.from('user_accounts').select('*'),
        supabase.from('consultations').select('*'),
        supabase.from('training_plans').select('*'),
        supabase.from('exercises').select('*'),
        supabase.from('workout_sessions').select('*'),
        supabase.from('follow_up_forms').select('*'),
        supabase.from('follow_up_requests').select('*'),
        supabase.from('patient_exams').select('*'),
        supabase.from('meal_plans').select('*') // ✅ Adicionado fetch dos planos
      ]);

      if (accountsRes.error) throw accountsRes.error;
      setUserAccounts(accountsRes.data || []);
      if (consultationsRes.error) throw consultationsRes.error;
      setConsultations(consultationsRes.data || []);
      if (plansRes.error) throw plansRes.error;
      setTrainingPlans(plansRes.data || []);
      if (exercisesRes.error) throw exercisesRes.error;
      setExercises(exercisesRes.data || []);
      if (sessionsRes.error) throw sessionsRes.error;
      setWorkoutSessions(sessionsRes.data || []);
      if (followUpFormsRes.error) throw followUpFormsRes.error;
      setFollowUpForms(followUpFormsRes.data || []);
      if (followUpRequestsRes.error) throw followUpRequestsRes.error;
      setFollowUpRequests(followUpRequestsRes.data || []);
      if (patientExamsRes.error) throw patientExamsRes.error;
      setPatientExams(patientExamsRes.data || []);
      if (mealPlansRes.error) throw mealPlansRes.error; // ✅ Adicionado
      setMealPlans(mealPlansRes.data || []); // ✅ Adicionado

    } catch (error) {
      toast({ title: "Erro ao carregar dados", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [supabase, toast]);

  return {
    consultations, setConsultations,
    trainingPlans, setTrainingPlans,
    exercises, setExercises,
    workoutSessions, setWorkoutSessions,
    userAccounts, setUserAccounts,
    followUpForms, setFollowUpForms,
    followUpRequests, setFollowUpRequests,
    patientExams, setPatientExams,
    mealPlans, setMealPlans, // ✅ Adicionado
    loading,
    fetchInitialData
  };
};
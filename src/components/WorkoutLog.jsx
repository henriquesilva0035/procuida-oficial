// src/components/WorkoutLog.jsx - VERSÃO COM CORREÇÃO FINAL E FEEDBACK

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from '@/components/ui/use-toast';
import { CheckCircle2, Play, Pause, RotateCcw, Timer, Loader2 } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

const WorkoutLog = ({ plan, workoutDayData, exercisesList, onLogWorkout, onCancel, workoutHistory }) => {
  const [activeSession, setActiveSession] = useLocalStorage('activeWorkoutSession', null);
  const [isSessionTimerRunning, setIsSessionTimerRunning] = useState(false);
  const [isRestTimerRunning, setIsRestTimerRunning] = useState(false);
  const [showRestModal, setShowRestModal] = useState(false);
  const [restTimer, setRestTimer] = useState(0);
  // ✅ NOVO ESTADO: Controla a exibição da mensagem de finalização
  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    if (!workoutDayData) return;

    if (activeSession && activeSession.dayKey === workoutDayData.dayKey) {
        // Sessão ativa encontrada
    } else {
      // Inicia uma nova sessão com a memória do último treino
      const lastSessionForThisDay = workoutHistory
        ?.filter(s => s.day_key === workoutDayData.dayKey)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];

      const initialLogs = workoutDayData.exercises.map(ex => {
        const lastExerciseLog = lastSessionForThisDay?.exercises_done
          ?.find(loggedEx => loggedEx.exerciseId === ex.exerciseId);
        const lastUsedWeight = lastExerciseLog?.sets
          ?.slice().reverse().find(s => s.weight)?.weight || ex.weight || '';
        return {
          exerciseId: ex.exerciseId, name: ex.name, sets: ex.sets, reps: ex.reps, rest: ex.rest, originalWeight: ex.weight || '',
          loggedSets: Array(parseInt(ex.sets, 10) || 1).fill(null).map(() => ({ reps: '', weight: lastUsedWeight, done: false }))
        };
      });
      setActiveSession({
        planId: plan.id, dayKey: workoutDayData.dayKey, dayName: workoutDayData.name,
        logs: initialLogs, currentIndex: 0, timer: 0
      });
    }
  }, [workoutDayData]);

  // ... (os outros useEffects para os timers permanecem iguais)
  useEffect(() => {
    let interval;
    if (isSessionTimerRunning) {
      interval = setInterval(() => {
        setActiveSession(prev => (prev ? { ...prev, timer: prev.timer + 1 } : null));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isSessionTimerRunning, setActiveSession]);

  useEffect(() => {
    let interval;
    if (isRestTimerRunning && restTimer > 0) {
      interval = setInterval(() => setRestTimer(prev => prev - 1), 1000);
    } else if (isRestTimerRunning && restTimer === 0) {
      setIsRestTimerRunning(false);
      setShowRestModal(false);
      toast({ title: "Descanso Finalizado!", description: "Hora de voltar ao treino! 💪", className: "bg-green-500 text-white" });
    }
    return () => clearInterval(interval);
  }, [isRestTimerRunning, restTimer]);


  const handleLogChange = (setIndex, field, value) => {
    setActiveSession(prev => {
      if (!prev) return null;
      const newLogs = prev.logs.map((log, logIndex) => {
        if (logIndex !== prev.currentIndex) return log;
        return { ...log, loggedSets: log.loggedSets.map((set, sIndex) => (sIndex !== setIndex) ? set : { ...set, [field]: value }) };
      });
      return { ...prev, logs: newLogs };
    });
  };

  const toggleSetDone = (setIndex) => {
    setActiveSession(prev => {
      if (!prev) return null;
      const newLogs = prev.logs.map((log, logIndex) => {
        if (logIndex !== prev.currentIndex) return log;
        return { ...log, loggedSets: log.loggedSets.map((set, sIndex) => (sIndex !== setIndex) ? set : { ...set, done: !set.done }) };
      });
      const updatedSet = newLogs[prev.currentIndex].loggedSets[setIndex];
      const currentExercise = newLogs[prev.currentIndex];
      if (updatedSet.done) {
        const restValue = parseInt(currentExercise.rest?.replace('s', ''), 10) || 60;
        setRestTimer(restValue); setIsRestTimerRunning(true); setShowRestModal(true);
      } else {
        setIsRestTimerRunning(false); setShowRestModal(false);
      }
      return { ...prev, logs: newLogs };
    });
  };

  const nextExercise = () => {
    if (activeSession && activeSession.currentIndex < activeSession.logs.length - 1) {
      setActiveSession(prev => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    } else {
      toast({ title: "Último exercício!", description: "Você completou todos os exercícios deste treino." });
    }
  };

  const prevExercise = () => {
    if (activeSession && activeSession.currentIndex > 0) {
      setActiveSession(prev => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
    }
  };

  const startSessionTimer = () => setIsSessionTimerRunning(true);
  const pauseSessionTimer = () => setIsSessionTimerRunning(false);
  const resetSessionTimer = () => {
    setIsSessionTimerRunning(false);
    setActiveSession(prev => (prev ? { ...prev, timer: 0 } : null));
  };

  const formatTime = (timeInSeconds) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };
  
  // ✅ FUNÇÃO MODIFICADA: Agora é async e controla o estado 'isFinishing'
  const handleFinishWorkout = async () => {
    if (!activeSession) return;
    pauseSessionTimer();
    setIsFinishing(true);

    const workoutData = {
      plan_id: activeSession.planId,
      plan_name: plan.name,
      day_key: activeSession.dayKey,
      day_name: activeSession.dayName,
      duration_seconds: activeSession.timer,
      exercises_done: activeSession.logs.map(exLog => ({
        exerciseId: exLog.exerciseId,
        name: exLog.name,
        sets: exLog.loggedSets.map(s => ({ reps: s.reps, weight: s.weight, done: s.done }))
      }))
    };
    
    // ✅ AGORA 'success' RECEBERÁ 'true' OU 'false' CORRETAMENTE
    const success = await onLogWorkout(workoutData);

    if (success) {
        // Este código agora será executado
        setTimeout(() => {
            setActiveSession(null); // Limpa a sessão pausada do navegador
            onCancel(); // Fecha o modal
        }, 5000); // Espera 1.5s mostrando a tela de sucesso
    } else {
        // Se o salvamento falhar, avisa o usuário e permite tentar de novo
        toast({ title: "Erro ao Salvar", description: "Não foi possível registrar o treino. Tente novamente.", variant: "destructive"});
        setIsFinishing(false);
    }
  };

  const handleCancel = () => {
    onCancel();
    setActiveSession(null);
  };

  if (!activeSession) {
    return <Card><CardContent className="p-6 text-center">Iniciando treino...</CardContent></Card>;
  }
  
  // ✅ NOVO LAYOUT: Mostra a tela de "Finalizado" ou o treino normal
  if (isFinishing) {
    return (
        <div className="flex flex-col items-center justify-center p-6 min-h-[400px]">
            <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
                <CheckCircle2 className="w-24 h-24 text-green-500 mb-6" />
            </motion.div>
            <h2 className="text-2xl font-bold text-slate-800">Treino Finalizado!</h2>
            <p className="text-slate-600">Bom trabalho! Seus dados foram salvos.</p>
        </div>
    );
  }

  const currentExercise = activeSession.logs[activeSession.currentIndex];
  const allSetsForCurrentExerciseDone = currentExercise.loggedSets.every(s => s.done);

  return (
    <>
      <div className="p-6 space-y-6">
        <div className="text-center text-lg font-semibold text-slate-700 mt-2">
            <Timer className="inline mr-2 h-5 w-5" /> {formatTime(activeSession.timer)}
        </div>
        <div className="flex justify-center space-x-2 mt-2">
            {!isSessionTimerRunning && activeSession.timer === 0 ? (
                <Button onClick={startSessionTimer} size="sm" variant="outline"><Play className="mr-1 h-4 w-4" /> Iniciar</Button>
            ) : isSessionTimerRunning ? (
                <Button onClick={pauseSessionTimer} size="sm" variant="outline"><Pause className="mr-1 h-4 w-4" /> Pausar</Button>
            ) : (
                 <Button onClick={startSessionTimer} size="sm" variant="outline"><Play className="mr-1 h-4 w-4" /> Continuar</Button>
            )}
            <Button onClick={resetSessionTimer} size="sm" variant="ghost" disabled={!isSessionTimerRunning && activeSession.timer === 0}><RotateCcw className="mr-1 h-4 w-4" /> Zerar</Button>
        </div>

        <div className="text-center mb-4">
          <h3 className="text-xl font-semibold text-slate-800">{currentExercise.name}</h3>
          <p className="text-sm text-slate-500">Exercício {activeSession.currentIndex + 1} de {activeSession.logs.length}</p>
        </div>

        <div className="space-y-3">
          {currentExercise.loggedSets.map((set, setIndex) => (
            <motion.div 
              key={setIndex}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: setIndex * 0.05 }}
              className={`p-4 rounded-lg border ${set.done ? 'bg-green-50 border-green-300' : 'bg-white'} ${!isSessionTimerRunning && 'opacity-60 cursor-not-allowed'}`}
            >
              <div className="flex items-center justify-between mb-2">
                <Label className="font-semibold text-slate-700">Série {setIndex + 1}</Label>
                <div className="flex items-center space-x-2">
                     <label htmlFor={`set-${setIndex}-done`} className="text-sm text-slate-600 select-none">Concluído</label>
                     <Checkbox id={`set-${setIndex}-done`} checked={set.done} onCheckedChange={() => toggleSetDone(setIndex)} disabled={!isSessionTimerRunning} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor={`set-${setIndex}-reps`} className="text-xs text-slate-500">Repetições</Label>
                  <Input id={`set-${setIndex}-reps`} type="text" placeholder={currentExercise.reps} value={set.reps} onChange={e => handleLogChange(setIndex, 'reps', e.target.value)} className="text-sm" disabled={!isSessionTimerRunning} />
                </div>
                <div>
                  <Label htmlFor={`set-${setIndex}-weight`} className="text-xs text-slate-500">Peso (kg)</Label>
                  <Input 
                    id={`set-${setIndex}-weight`} type="text" placeholder={currentExercise.originalWeight || '0'} 
                    value={set.weight} onChange={e => handleLogChange(setIndex, 'weight', e.target.value)} 
                    className="text-sm" disabled={!isSessionTimerRunning} 
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex justify-between items-center mt-6">
          <Button onClick={prevExercise} variant="outline" disabled={activeSession.currentIndex === 0 || !isSessionTimerRunning}>Anterior</Button>
          <Button onClick={nextExercise} variant="outline" disabled={activeSession.currentIndex === activeSession.logs.length - 1 || !isSessionTimerRunning}>Próximo</Button>
        </div>
        
        {allSetsForCurrentExerciseDone && activeSession.currentIndex === activeSession.logs.length -1 && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="mt-6 text-center">
                <Button onClick={handleFinishWorkout} className="w-full bg-green-600 hover:bg-green-700 text-lg py-3">
                  <CheckCircle2 className="mr-2 h-6 w-6" /> Finalizar Treino
              </Button>
          </motion.div>
        )}
      </div>

      {showRestModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
              <motion.div 
                  initial={{scale:0.7, opacity:0}} animate={{scale:1, opacity:1}}
                  className="bg-white p-8 rounded-xl shadow-2xl text-center w-full max-w-sm"
              >
                  <Timer className="w-16 h-16 text-blue-500 mx-auto mb-4"/>
                  <h2 className="text-3xl font-bold text-slate-800 mb-2">Descanso!</h2>
                  <p className="text-7xl font-mono text-blue-600 mb-4">{formatTime(restTimer)}</p>
                  <p className="text-slate-600 mb-6">Aproveite para recuperar o fôlego.</p>
                  <Button onClick={() => {setIsRestTimerRunning(false); setShowRestModal(false);}} variant="outline" className="w-full">
                      Pular Descanso
                  </Button>
              </motion.div>
          </div>
      )}
    </>
  );
};

export default WorkoutLog;
// src/components/TrainingPlanForm.jsx

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { PlusCircle, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const TrainingPlanForm = ({ 
  onSubmit, 
  students = [], 
  exercises = [], 
  currentPatientId = null, 
  currentPatientName = null,
  currentUser,
  // ✅ CORREÇÃO: A propriedade está agora a ser recebida corretamente aqui
  isTemplateMode = false 
}) => {
  const [planName, setPlanName] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState(currentPatientId || '');
  const [schedule, setSchedule] = useState([
    { id: uuidv4(), name: 'Treino A', exercises: [] }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (currentPatientId) {
      setSelectedStudentId(currentPatientId);
    }
  }, [currentPatientId]);

  const handleDayNameChange = (dayId, newName) => {
    setSchedule(prevSchedule => 
      prevSchedule.map(day => day.id === dayId ? { ...day, name: newName } : day)
    );
  };

  const handleAddDay = () => {
    const nextLetter = String.fromCharCode(65 + schedule.length); // 65 é o código ASCII para 'A'
    setSchedule(prev => [
      ...prev, 
      { id: uuidv4(), name: `Treino ${nextLetter}`, exercises: [] }
    ]);
  };

  const handleRemoveDay = (dayId) => {
    setSchedule(prev => prev.filter(day => day.id !== dayId));
  };

  const handleAddExerciseToDay = (dayId, exerciseId) => {
    const exercise = exercises.find(ex => ex.id === exerciseId);
    if (exercise) {
      setSchedule(prevSchedule => 
        prevSchedule.map(day => {
          if (day.id === dayId) {
            return {
              ...day,
              exercises: [...day.exercises, { 
                exerciseId: exercise.id, 
                name: exercise.name, 
                sets: '3', 
                reps: '10-12', 
                rest: '60s', 
                weight: '' 
              }]
            };
          }
          return day;
        })
      );
    }
  };

  const handleExerciseDetailChange = (dayId, exerciseIndex, field, value) => {
    setSchedule(prevSchedule => 
      prevSchedule.map(day => {
        if (day.id === dayId) {
          const newExercises = [...day.exercises];
          newExercises[exerciseIndex] = { ...newExercises[exerciseIndex], [field]: value };
          return { ...day, exercises: newExercises };
        }
        return day;
      })
    );
  };

  const handleRemoveExerciseFromDay = (dayId, exerciseIndex) => {
    setSchedule(prevSchedule => 
      prevSchedule.map(day => {
        if (day.id === dayId) {
          return {
            ...day,
            exercises: day.exercises.filter((_, i) => i !== exerciseIndex)
          };
        }
        return day;
      })
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    if (!currentUser?.id) {
      toast({ title: "Erro", description: "Faça login novamente.", variant: "destructive" });
      setIsSubmitting(false);
      return;
    }

    if (!planName) {
      toast({ title: "Erro", description: "O nome do plano é obrigatório.", variant: "destructive" });
      setIsSubmitting(false);
      return;
    }

    if (!isTemplateMode && !selectedStudentId) {
        toast({ title: "Erro", description: "Por favor, selecione um aluno.", variant: "destructive" });
        setIsSubmitting(false);
        return;
    }

    const student = students.find(s => s.id === selectedStudentId);

    try {
      await onSubmit({
        plan_name: planName,
        patient_id: isTemplateMode ? null : selectedStudentId,
        patient_name: isTemplateMode ? null : (student?.name || currentPatientName),
        schedule: schedule,
      });

    } catch (error) {
      toast({ title: "Erro Inesperado", description: error.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="w-full max-w-5xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl text-gradient-blue">
            {isTemplateMode ? 'Criar Novo Plano Modelo' : 
             currentPatientName ? `Novo Plano para ${currentPatientName}` : 'Criar Plano de Treino'}
          </CardTitle>
          <CardDescription>
            {isTemplateMode ? 'Defina um nome e os treinos para este modelo.' : 'Defina o plano, aluno e os treinos semanais.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="planName">Nome do Plano/Modelo*</Label>
                <Input 
                  id="planName" 
                  value={planName} 
                  onChange={(e) => setPlanName(e.target.value)} 
                  required 
                />
              </div>

              {!currentPatientId && !isTemplateMode && (
                <div className="space-y-2">
                  <Label>Aluno*</Label>
                  <select 
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm h-10"
                    required
                  >
                    <option value="" disabled>Selecione um aluno</option>
                    {students.map(student => (
                      <option key={student.id} value={student.id}>
                        {student.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            
            <div className="space-y-6">
              {schedule.map((day, dayIndex) => (
                <Card key={day.id} className="bg-slate-50 overflow-hidden">
                  <CardHeader className="bg-slate-100 p-4 flex justify-between items-center">
                    <Input 
                      value={day.name}
                      onChange={(e) => handleDayNameChange(day.id, e.target.value)}
                      className="text-lg font-semibold border-0 focus-visible:ring-0 p-0 h-auto bg-transparent"
                    />
                    {schedule.length > 1 && (
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="text-red-500 hover:text-red-700 h-8 w-8"
                        onClick={() => handleRemoveDay(day.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="p-4 space-y-3">
                    {day.exercises.map((ex, exIndex) => (
                      <motion.div key={exIndex} className="p-3 border rounded-md bg-white space-y-2">
                        <div className="flex justify-between items-center">
                          <h4 className="font-semibold text-sm">{ex.name}</h4>
                          <Button 
                            type="button"
                            variant="ghost" 
                            size="icon" 
                            className="text-red-500 hover:text-red-700 h-7 w-7"
                            onClick={() => handleRemoveExerciseFromDay(day.id, exIndex)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <Input placeholder="Séries" value={ex.sets} onChange={(e) => handleExerciseDetailChange(day.id, exIndex, 'sets', e.target.value)} className="text-xs"/>
                          <Input placeholder="Repetições" value={ex.reps} onChange={(e) => handleExerciseDetailChange(day.id, exIndex, 'reps', e.target.value)} className="text-xs"/>
                          <Input placeholder="Descanso" value={ex.rest} onChange={(e) => handleExerciseDetailChange(day.id, exIndex, 'rest', e.target.value)} className="text-xs"/>
                          <Input placeholder="Peso" value={ex.weight} onChange={(e) => handleExerciseDetailChange(day.id, exIndex, 'weight', e.target.value)} className="text-xs"/>
                        </div>
                      </motion.div>
                    ))}
                    <select 
                      onChange={(e) => { handleAddExerciseToDay(day.id, e.target.value); e.target.value = ""; }} 
                      className="w-full mt-2 px-3 py-2 border rounded-md text-sm h-10"
                      value=""
                    >
                      <option value="" disabled>Adicionar exercício...</option>
                      {exercises.map(ex => (
                        <option key={ex.id} value={ex.id}>{ex.name}</option>
                      ))}
                    </select>
                  </CardContent>
                </Card>
              ))}
               <Button type="button" variant="outline" onClick={handleAddDay} className="w-full">
                <PlusCircle className="h-4 w-4 mr-2" /> Adicionar Dia de Treino
              </Button>
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isSubmitting}>
              {isSubmitting ? 'Salvando...' : (isTemplateMode ? 'Salvar Plano Modelo' : 'Salvar Plano de Treino')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default TrainingPlanForm;
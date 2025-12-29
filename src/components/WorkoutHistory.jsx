// src/components/WorkoutHistory.jsx

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookOpen, Check, Clock, Dumbbell } from 'lucide-react';

const WorkoutHistory = ({ sessions = [] }) => {

  const formatTime = (timeInSeconds) => {
    if (!timeInSeconds) return '00:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit', month: 'long', year: 'numeric'
    });
  };

  if (sessions.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-800">Nenhum Treino Registrado</h3>
          <p className="text-gray-500 mt-1">
            Complete seu primeiro treino para vê-lo aqui.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico de Treinos</CardTitle>
        <CardDescription>Aqui estão todas as suas sessões de treino registradas.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full space-y-2">
          {sessions.map((session) => (
            <AccordionItem value={session.id} key={session.id} className="border bg-slate-50 rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex justify-between items-center w-full">
                  <div className="text-left">
                    <p className="font-semibold text-base text-blue-800">{session.plan_name} - {session.day_name}</p>
                    <p className="text-sm text-gray-500">{formatDate(session.completed_at)}</p>
                  </div>
                  <div className="text-right text-sm text-gray-600 flex items-center mr-4">
                    <Clock className="w-4 h-4 mr-2" />
                    {formatTime(session.duration_seconds)}
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="pt-2 pb-4 space-y-3">
                  {session.exercises_done.map((ex, index) => (
                    <div key={index} className="p-3 bg-white rounded shadow-sm">
                      <h4 className="font-semibold text-slate-800 flex items-center">
                        <Dumbbell className="w-4 h-4 mr-2 text-indigo-500" />
                        {ex.name}
                      </h4>
                      <ul className="mt-2 pl-2 border-l-2 border-slate-200 text-xs text-slate-600 space-y-1">
                        {ex.sets.map((set, setIndex) => (
                           set.done && (
                             <li key={setIndex} className="flex items-center space-x-3">
                                <Check className="w-3 h-3 text-green-500" />
                                <span>
                                  Série {setIndex + 1}: <strong>{set.reps} reps</strong> com <strong>{set.weight || '0'} kg</strong>
                                </span>
                             </li>
                           )
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default WorkoutHistory;
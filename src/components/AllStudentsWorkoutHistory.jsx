// src/components/AllStudentsWorkoutHistory.jsx

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookOpen, Check, Clock, Dumbbell, User, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const AllStudentsWorkoutHistory = ({ sessions = [], students = [] }) => {
  // Estados para controlar os filtros e a visualização
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]); // Inicia com a data de hoje
  const [visibleCount, setVisibleCount] = useState(5);

  const getStudentById = (id) => students.find(s => s.id === id);

  // Filtra as sessões com base na data selecionada
  const filteredSessions = useMemo(() => {
    if (!filterDate) return sessions; // Se não houver data, mostra tudo
    return sessions.filter(session => {
      const sessionDate = new Date(session.completed_at || session.created_at).toISOString().split('T')[0];
      return sessionDate === filterDate;
    });
  }, [sessions, filterDate]);

  const visibleSessions = filteredSessions.slice(0, visibleCount);

  const formatTime = (timeInSeconds) => {
    if (!timeInSeconds && timeInSeconds !== 0) return '00:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Data indisponível';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Data inválida';
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico de Treinos dos Alunos</CardTitle>
        <CardDescription>Veja os treinos que seus alunos finalizaram. Por padrão, exibe os treinos de hoje.</CardDescription>
        
        {/* Filtro de Data */}
        <div className="flex items-center space-x-2 pt-4">
            <Filter className="w-4 h-4 text-gray-600" />
            <Label htmlFor="filter-date" className="font-semibold">Filtrar por data:</Label>
            <Input 
                id="filter-date"
                type="date" 
                value={filterDate} 
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-48"
            />
            <Button variant="ghost" onClick={() => setFilterDate('')}>Limpar Filtro</Button>
        </div>
      </CardHeader>
      <CardContent>
        {visibleSessions.length > 0 ? (
          <div className="space-y-4">
            <Accordion type="single" collapsible className="w-full space-y-2">
              {visibleSessions.map((session) => {
                const student = getStudentById(session.patient_id);
                return (
                  <AccordionItem value={session.id} key={session.id} className="border bg-slate-50 rounded-lg px-4">
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex justify-between items-center w-full">
                        <div className="flex items-center space-x-3 text-left">
                          <Avatar className="h-9 w-9">
                              <AvatarImage src={student?.avatar} />
                              <AvatarFallback>{student?.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-sm text-blue-800">{student?.name || 'Aluno não encontrado'}</p>
                            <p className="text-xs text-gray-500">{session.plan_name} - {session.day_name}</p>
                          </div>
                        </div>
                        <div className="text-right text-xs text-gray-600 flex items-center mr-4">
                            <span>{formatDate(session.completed_at || session.created_at)}</span>
                            <Clock className="w-4 h-4 mr-2 ml-4" />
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
                                        Série {setIndex + 1}: <strong>{set.reps || '0'} reps</strong> com <strong>{set.weight || '0'} kg</strong>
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
                );
              })}
            </Accordion>
            {/* Botão "Ver Mais" / "Ver Menos" */}
            {filteredSessions.length > 5 && (
                <div className="pt-4 text-center">
                    <Button variant="outline" onClick={() => setVisibleCount(prev => prev === 5 ? filteredSessions.length : 5)}>
                        {visibleCount === 5 ? (
                            <><ChevronDown className="w-4 h-4 mr-2" /> Ver Mais {filteredSessions.length - 5} registro(s)</>
                        ) : (
                            <><ChevronUp className="w-4 h-4 mr-2" /> Ver Menos</>
                        )}
                    </Button>
                </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-800">Nenhum Treino Encontrado</h3>
            <p className="text-gray-500 mt-1">
              {filterDate ? "Nenhum aluno finalizou treino nesta data." : "Nenhum treino foi registrado ainda."}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AllStudentsWorkoutHistory;
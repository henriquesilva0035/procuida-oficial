// src/components/TrainingPlanView.jsx

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlayCircle } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
// ✅ ALTERAÇÃO: Adicionado DialogDescription para corrigir o aviso do console.
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const getYouTubeEmbedUrl = (url) => {
  if (!url) return '';
  let videoId = '';
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname === 'youtu.be') {
      videoId = urlObj.pathname.slice(1);
    } else if (urlObj.hostname.includes('youtube.com')) {
      videoId = urlObj.searchParams.get('v');
    }
  } catch (error) {
    console.error("URL de vídeo inválida:", url, error);
    return '';
  }
  
  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  }
  return '';
};


const TrainingPlanView = ({ plan, exercisesList = [], onStartWorkout, isPersonalViewing = false }) => {
  const [playingVideoUrl, setPlayingVideoUrl] = useState('');

  if (!plan) {
    return (
      <Card><CardContent className="p-6 text-center text-gray-500">Nenhum plano de treino para exibir.</CardContent></Card>
    );
  }

  const daysWithExercises = Object.entries(plan.schedule || {}).filter(([_, dayData]) => dayData.exercises && dayData.exercises.length > 0);

  return (
    <>
      <Card className="w-full shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-6 rounded-t-lg">
          <div>
            <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
            <CardDescription className="text-blue-100">
              {isPersonalViewing ? `Aluno: ${plan.patient_name || 'N/A'}` : "Seu plano de treino atual."}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-2">
          {daysWithExercises.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {daysWithExercises.map(([dayKey, dayData]) => (
                <AccordionItem value={dayKey} key={dayKey}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex justify-between items-center w-full">
                      <div className="text-left">
                        <p className="font-semibold text-base text-indigo-700">{dayData.name}</p>
                        <p className="text-xs text-gray-500">{dayKey}</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="p-4 bg-slate-50 rounded-md space-y-4">
                      {!isPersonalViewing && onStartWorkout && (
                        <Button
                          onClick={() => onStartWorkout(dayData, dayKey)}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <PlayCircle className="mr-2 h-5 w-5" /> Iniciar {dayData.name}
                        </Button>
                      )}
                      
                      {dayData.exercises && dayData.exercises.length > 0 ? (
                        <ul className="space-y-3">
                          {dayData.exercises.map((ex, index) => {
                            const exerciseDetails = exercisesList.find(e => e.id === ex.exerciseId);
                            return (
                              <li key={index} className="p-3 bg-white rounded-md shadow-sm">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-medium text-slate-800">{ex.name || exerciseDetails?.name || 'Exercício'}</h4>
                                  {exerciseDetails?.muscleGroup && <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full">{exerciseDetails.muscleGroup}</span>}
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 mt-2 text-sm text-slate-600">
                                  <p><strong>Séries:</strong> {ex.sets}</p>
                                  <p><strong>Reps:</strong> {ex.reps}</p>
                                  <p><strong>Descanso:</strong> {ex.rest}</p>
                                  {ex.weight && <p><strong>Carga/Obs:</strong> {ex.weight}</p>}
                                </div>
                                {exerciseDetails?.videoUrl && (
                                  <Button 
                                    variant="link" 
                                    className="text-xs p-0 h-auto text-blue-500"
                                    onClick={() => setPlayingVideoUrl(exerciseDetails.videoUrl)}
                                  >
                                    Ver vídeo
                                  </Button>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="text-sm text-slate-500 italic">Nenhum exercício atribuído.</p>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <p className="text-center text-slate-500 py-4">Nenhum exercício atribuído a este plano ainda.</p>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!playingVideoUrl} onOpenChange={(isOpen) => { if (!isOpen) setPlayingVideoUrl('') }}>
        {/* ✅ ALTERAÇÃO: Trocado 'max-w-2xl' por 'max-w-lg' para deixar o modal menos retangular. */}
        <DialogContent className="max-w-lg w-full p-2 sm:p-4">
            <DialogHeader>
                <DialogTitle>Vídeo do Exercício</DialogTitle>
                {/* ✅ ALTERAÇÃO: Adicionada a descrição para corrigir o aviso do console. */}
                <DialogDescription>
                    Assista ao vídeo para a execução correta do exercício.
                </DialogDescription>
            </DialogHeader>
            <div className="aspect-video mt-4">
                <iframe
                    key={playingVideoUrl}
                    width="100%"
                    height="100%"
                    src={getYouTubeEmbedUrl(playingVideoUrl)}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen>
                </iframe>
            </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TrainingPlanView;
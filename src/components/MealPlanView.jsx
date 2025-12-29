// src/components/MealPlanView.jsx

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Utensils, Clock, Apple, Loader2 } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { toast } from './ui/use-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Importando o componente de layout do PDF
import MealPlanPDF from './MealPlanPDF';

const MealPlanView = ({ plans = [], patientName }) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [planToExport, setPlanToExport] = useState(null);
  const pdfRef = useRef();

  const handleDownloadPdf = (plan) => {
    setPlanToExport(plan);
  };

  useEffect(() => {
    if (planToExport && pdfRef.current) {
      setIsGeneratingPdf(true);
      toast({ title: "Gerando PDF...", description: "Por favor, aguarde um momento." });

      setTimeout(async () => {
        try {
          const input = pdfRef.current;
          const canvas = await html2canvas(input, { scale: 2, useCORS: true });
          const imgData = canvas.toDataURL('image/png');
          const pdf = new jsPDF('p', 'mm', 'a4'); 
          
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = pdf.internal.pageSize.getHeight();
          const canvasWidth = canvas.width;
          const canvasHeight = canvas.height;
          const ratio = canvasWidth / pdfWidth;
          const imgHeight = canvasHeight / ratio;
          
          let heightLeft = imgHeight;
          let position = 0;

          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
          heightLeft -= pdfHeight;

          // ALTERAÇÃO CRÍTICA: Mesma correção da lógica de múltiplas páginas
          while (heightLeft > 0) {
            position -= pdfHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pdfHeight;
          }

          const fileName = `plano_alimentar_${patientName?.replace(/\s+/g, "_") || 'paciente'}_${new Date(planToExport.created_at).toLocaleDateString("pt-BR").replace(/\//g, "-")}.pdf`;
          pdf.save(fileName);
          toast({ title: "Sucesso!", description: "Seu PDF foi baixado." });

        } catch (error) {
          console.error("Erro ao gerar PDF:", error);
          toast({ title: "Erro", description: "Não foi possível gerar o PDF.", variant: "destructive" });
        } finally {
          setIsGeneratingPdf(false);
          setPlanToExport(null);
        }
      }, 500);
    }
  }, [planToExport, patientName]);

  if (plans.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Utensils className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-800">Nenhum Plano Alimentar</h3>
          <p className="text-gray-500 mt-1">
            Seu nutricionista ainda não cadastrou um plano alimentar para você.
          </p>
        </CardContent>
      </Card>
    );
  }

  const sortedPlans = [...plans].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <>
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <MealPlanPDF ref={pdfRef} plan={planToExport} patientName={patientName} />
      </div>

      <div className="space-y-6">
        {sortedPlans.map((plan) => (
          <Card key={plan.id} className="shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl text-green-700">{plan.plan_name}</CardTitle>
                <CardDescription>
                  Criado em: {new Date(plan.created_at).toLocaleDateString('pt-BR')}
                </CardDescription>
              </div>
              <Button onClick={() => handleDownloadPdf(plan)} disabled={isGeneratingPdf}>
                {isGeneratingPdf && planToExport?.id === plan.id ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                    <Download className="w-4 h-4 mr-2" />
                )}
                Baixar PDF
              </Button>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible defaultValue="item-0" className="w-full">
                {(plan.schedule || []).map((meal, mealIndex) => (
                  <AccordionItem value={`item-${mealIndex}`} key={meal.id}>
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex justify-between items-center w-full">
                        <div className="flex items-center space-x-3 text-left">
                          <Utensils className="w-5 h-5 text-green-600" />
                          <div>
                            <p className="font-semibold text-base text-gray-800">{meal.name}</p>
                            {meal.time && <p className="text-xs text-gray-500 flex items-center"><Clock className="w-3 h-3 mr-1"/>{meal.time}</p>}
                          </div>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="pt-2 pb-4 space-y-2 pl-4">
                        {meal.foods.map((food) => (
                          <div key={food.id} className="flex items-center p-2 bg-green-50/50 rounded-md">
                            <Apple className="w-4 h-4 mr-3 text-green-500" />
                            <div className="flex-grow font-medium text-sm text-gray-700">{food.name}</div>
                            <div className="text-sm text-gray-600">{food.quantity}</div>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
};

export default MealPlanView;
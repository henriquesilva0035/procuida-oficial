// src/components/ConsultationDetails.jsx

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Weight, Ruler, Target, User, FileText, Download, Activity, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// Importando o layout do PDF
import ConsultationPDFLayout from './ConsultationPDFLayout';

const ConsultationDetails = ({ consultation, onClose, logoUrl }) => {
  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const getBMI = (w, h) => (w && h) ? (w / Math.pow(h / 100, 2)).toFixed(1) : null;
  const getBMICategory = (bmi) => {
    if (!bmi) return null;
    if (bmi < 18.5) return { label: 'Abaixo do peso', color: 'bg-blue-100 text-blue-800' };
    if (bmi < 25) return { label: 'Peso normal', color: 'bg-green-100 text-green-800' };
    if (bmi < 30) return { label: 'Sobrepeso', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Obesidade', color: 'bg-red-100 text-red-800' };
  };
  
  const measurements = consultation.measurements || {};
  const bmi = getBMI(measurements.weight, measurements.height);
  const bmiCategory = getBMICategory(bmi);

  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const pdfRef = useRef();

  const handleExportPDF = () => {
    if (!pdfRef.current) return;
    setIsGeneratingPdf(true);
    toast({ title: "Gerando PDF...", description: "Isso pode levar alguns segundos." });
    
    setTimeout(async () => {
        try {
            const input = pdfRef.current;
            const canvas = await html2canvas(input, { scale: 2, useCORS: true });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const ratio = canvasWidth / pdfWidth;
            const imgHeight = canvasHeight / ratio;

            let heightLeft = imgHeight;
            let position = 0;

            // Adiciona a primeira página/parte da imagem
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pdfHeight;

            // Adiciona novas páginas enquanto houver conteúdo restante
            while (heightLeft > 0) {
                // ALTERAÇÃO CRÍTICA: A posição é movida para cima pelo tamanho de uma página inteira
                position -= pdfHeight; 
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
                heightLeft -= pdfHeight;
            }

            const fileName = `consulta_${consultation.patient_name?.replace(/\s+/g, "_") || 'paciente'}_${new Date(consultation.date).toLocaleDateString("pt-BR").replace(/\//g, "-")}.pdf`;
            pdf.save(fileName);
            toast({ title: "Sucesso!", description: "PDF gerado e baixado." });
        } catch (error) {
            console.error("Erro ao gerar PDF:", error);
            toast({ title: "Erro ao gerar PDF", description: "Houve um problema ao criar o arquivo.", variant: "destructive" });
        } finally {
            setIsGeneratingPdf(false);
        }
    }, 500);
  };
  
  const hasCircunferencias = measurements.waist || measurements.hip || measurements.arm || measurements.chest || measurements.thigh || measurements.calf;
  const hasDobras = measurements.triceps_skinfold || measurements.subscapular_skinfold || measurements.suprailiac_skinfold || measurements.abdominal_skinfold || measurements.thigh_skinfold;
  const hasAnotacoes = consultation.goals || consultation.observations || consultation.diet_plan;

  return (
    <>
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <ConsultationPDFLayout ref={pdfRef} consultation={consultation} />
      </div>

      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-gray-50 rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col">
          <div className="bg-white border-b px-6 py-4 flex justify-between items-center sticky top-0 z-10 rounded-t-lg">
            <div>
              <h2 className="text-xl font-semibold">Detalhes da Consulta</h2>
              <p className="text-sm text-gray-500">{formatDate(consultation.date)}</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={isGeneratingPdf}>
                {isGeneratingPdf ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                PDF
              </Button>
              <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
            </div>
          </div>

          <div className="overflow-y-auto">
            <div id="consulta-visivel-content" className="p-6 space-y-6 bg-white">
              <Card>
                <CardHeader><CardTitle className="flex items-center text-lg"><User className="w-5 h-5 mr-2" /> Paciente: {consultation.patient_name}</CardTitle></CardHeader>
              </Card>

              <Card>
                <CardHeader><CardTitle className="flex items-center text-lg"><Weight className="w-5 h-5 mr-2" /> Medidas Básicas</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-4 bg-blue-50 rounded-lg"><p className="text-sm text-gray-600">Peso</p><p className="text-2xl font-bold text-blue-600">{measurements.weight || 'N/A'} kg</p></div>
                    <div className="text-center p-4 bg-green-50 rounded-lg"><p className="text-sm text-gray-600">Altura</p><p className="text-2xl font-bold text-green-600">{measurements.height || 'N/A'} cm</p></div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg"><p className="text-sm text-gray-600">IMC</p><p className="text-2xl font-bold text-purple-600">{bmi || 'N/A'}</p>{bmiCategory && <Badge className={`mt-2 ${bmiCategory.color}`}>{bmiCategory.label}</Badge>}</div>
                  </div>
                </CardContent>
              </Card>

              {hasCircunferencias && (
                <Card>
                  <CardHeader><CardTitle className="flex items-center text-lg"><Ruler className="w-5 h-5 mr-2" /> Circunferências (cm)</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-center">
                      {measurements.waist && <div><p className="text-sm text-gray-500">Cintura</p><p className="font-semibold">{measurements.waist}</p></div>}
                      {measurements.hip && <div><p className="text-sm text-gray-500">Quadril</p><p className="font-semibold">{measurements.hip}</p></div>}
                      {measurements.arm && <div><p className="text-sm text-gray-500">Braço</p><p className="font-semibold">{measurements.arm}</p></div>}
                      {measurements.chest && <div><p className="text-sm text-gray-500">Tórax</p><p className="font-semibold">{measurements.chest}</p></div>}
                      {measurements.thigh && <div><p className="text-sm text-gray-500">Coxa</p><p className="font-semibold">{measurements.thigh}</p></div>}
                      {measurements.calf && <div><p className="text-sm text-gray-500">Panturrilha</p><p className="font-semibold">{measurements.calf}</p></div>}
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {hasDobras && (
                <Card>
                  <CardHeader><CardTitle className="flex items-center text-lg"><Activity className="w-5 h-5 mr-2" /> Dobras Cutâneas (mm)</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
                      {measurements.triceps_skinfold && <div><p className="text-sm text-gray-500">Tríceps</p><p className="font-semibold">{measurements.triceps_skinfold}</p></div>}
                      {measurements.subscapular_skinfold && <div><p className="text-sm text-gray-500">Subescapular</p><p className="font-semibold">{measurements.subscapular_skinfold}</p></div>}
                      {measurements.suprailiac_skinfold && <div><p className="text-sm text-gray-500">Supra-ilíaca</p><p className="font-semibold">{measurements.suprailiac_skinfold}</p></div>}
                      {measurements.abdominal_skinfold && <div><p className="text-sm text-gray-500">Abdominal</p><p className="font-semibold">{measurements.abdominal_skinfold}</p></div>}
                      {measurements.thigh_skinfold && <div><p className="text-sm text-gray-500">Coxa</p><p className="font-semibold">{measurements.thigh_skinfold}</p></div>}
                    </div>
                  </CardContent>
                </Card>
              )}

              {hasAnotacoes && (
                <Card>
                  <CardHeader><CardTitle className="flex items-center text-lg"><FileText className="w-5 h-5 mr-2" /> Anotações</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    {consultation.goals && <div><p className="text-sm font-medium text-gray-600 mb-2">Objetivos</p><div className="p-3 bg-blue-50 rounded-lg text-sm text-gray-800 whitespace-pre-wrap">{consultation.goals}</div></div>}
                    {consultation.observations && <div><p className="text-sm font-medium text-gray-600 mb-2">Observações</p><div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-800 whitespace-pre-wrap">{consultation.observations}</div></div>}
                    {consultation.diet_plan && <div><p className="text-sm font-medium text-gray-600 mb-2">Plano Alimentar</p><div className="p-3 bg-green-50 rounded-lg text-sm text-gray-800 whitespace-pre-wrap">{consultation.diet_plan}</div></div>}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default ConsultationDetails;
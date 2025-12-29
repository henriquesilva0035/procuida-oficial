// src/components/ConsultationPDFLayout.jsx

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Weight, Ruler, Activity, FileText } from 'lucide-react';

// Funções auxiliares para formatação (sem alterações aqui)
const formatDate = (dateString) => new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const getBMI = (w, h) => (w && h) ? (w / Math.pow(h / 100, 2)).toFixed(1) : 'N/A';
const getBMICategory = (bmi) => {
    if (!bmi || bmi === 'N/A') return null;
    if (bmi < 18.5) return { label: 'Abaixo do peso', color: 'bg-blue-100 text-blue-800' };
    if (bmi < 25) return { label: 'Peso normal', color: 'bg-green-100 text-green-800' };
    if (bmi < 30) return { label: 'Sobrepeso', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Obesidade', color: 'bg-red-100 text-red-800' };
};

const ConsultationPDFLayout = React.forwardRef(({ consultation }, ref) => {
  if (!consultation) return null;

  const measurements = consultation.measurements || {};
  const bmi = getBMI(measurements.weight, measurements.height);
  const bmiCategory = getBMICategory(bmi);

  const hasCircunferencias = measurements.waist || measurements.hip || measurements.arm || measurements.chest || measurements.thigh || measurements.calf;
  const hasDobras = measurements.triceps_skinfold || measurements.subscapular_skinfold || measurements.suprailiac_skinfold || measurements.abdominal_skinfold || measurements.thigh_skinfold;
  const hasAnotacoes = consultation.goals || consultation.observations || consultation.diet_plan;

  return (
    // ALTERAÇÃO: Diminuído o padding geral de p-8 para p-6
    <div ref={ref} className="p-6 bg-white text-gray-800 font-sans" style={{ width: '210mm' }}>
        <header className="flex justify-between items-center pb-3 border-b-2 border-blue-600">
            <div>
                <h1 className="text-3xl font-bold text-blue-700">Relatório da Consulta</h1>
                <p className="text-base text-gray-600">Data: {formatDate(consultation.date)}</p>
            </div>
            <div className="text-right">
                <p className="font-semibold text-lg">{consultation.patient_name}</p>
                <p className="text-sm text-gray-500">Paciente</p>
            </div>
        </header>

        {/* ALTERAÇÃO: Diminuído o espaçamento entre os cards de space-y-5 para space-y-3 */}
        <main className="mt-5 space-y-3">
            {/* ALTERAÇÃO: Reduzido padding e espaçamento interno dos cards */}
            <Card>
              <CardHeader className="p-3"><CardTitle className="flex items-center text-base"><Weight className="w-4 h-4 mr-2" /> Medidas Básicas</CardTitle></CardHeader>
              <CardContent className="p-3 pt-0">
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-2 bg-blue-50 rounded-lg"><p className="text-xs text-gray-600">Peso</p><p className="text-xl font-bold text-blue-600">{measurements.weight || 'N/A'} kg</p></div>
                  <div className="text-center p-2 bg-green-50 rounded-lg"><p className="text-xs text-gray-600">Altura</p><p className="text-xl font-bold text-green-600">{measurements.height || 'N/A'} cm</p></div>
                  <div className="text-center p-2 bg-purple-50 rounded-lg"><p className="text-xs text-gray-600">IMC</p><p className="text-xl font-bold text-purple-600">{bmi}</p>{bmiCategory && <Badge className={`mt-1 text-[10px] font-medium ${bmiCategory.color}`}>{bmiCategory.label}</Badge>}</div>
                </div>
              </CardContent>
            </Card>

            {hasCircunferencias && (
              <Card>
                <CardHeader className="p-3"><CardTitle className="flex items-center text-base"><Ruler className="w-4 h-4 mr-2" /> Circunferências (cm)</CardTitle></CardHeader>
                <CardContent className="p-3 pt-0">
                  <div className="grid grid-cols-3 gap-x-3 gap-y-2 text-center">
                    {Object.entries(measurements).map(([key, value]) => {
                      if (['waist', 'hip', 'arm', 'chest', 'thigh', 'calf'].includes(key) && value) {
                        const labels = {waist: 'Cintura', hip: 'Quadril', arm: 'Braço', chest: 'Tórax', thigh: 'Coxa', calf: 'Panturrilha'};
                        return (<div key={key}><p className="text-[11px] text-gray-500">{labels[key]}</p><p className="font-semibold text-sm">{value}</p></div>)
                      }
                      return null;
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
            
            {hasDobras && (
              <Card>
                <CardHeader className="p-3"><CardTitle className="flex items-center text-base"><Activity className="w-4 h-4 mr-2" /> Dobras Cutâneas (mm)</CardTitle></CardHeader>
                <CardContent className="p-3 pt-0">
                   <div className="grid grid-cols-3 lg:grid-cols-5 gap-x-3 gap-y-2 text-center">
                    {Object.entries(measurements).map(([key, value]) => {
                      if (key.includes('_skinfold') && value) {
                        const labels = {triceps_skinfold: 'Tríceps', subscapular_skinfold: 'Subescapular', suprailiac_skinfold: 'Supra-ilíaca', abdominal_skinfold: 'Abdominal', thigh_skinfold: 'Coxa'};
                        return (<div key={key}><p className="text-[11px] text-gray-500">{labels[key]}</p><p className="font-semibold text-sm">{value}</p></div>)
                      }
                      return null;
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {hasAnotacoes && (
              <Card>
                <CardHeader className="p-3"><CardTitle className="flex items-center text-base"><FileText className="w-4 h-4 mr-2" /> Anotações</CardTitle></CardHeader>
                {/* ALTERAÇÃO: Diminuído espaçamento e padding */}
                <CardContent className="p-3 pt-0 space-y-2 text-sm">
                  {consultation.goals && <div><p className="font-semibold text-gray-700 text-xs mb-1">Objetivos</p><div className="p-2 bg-blue-50 rounded-md text-gray-800 whitespace-pre-wrap text-xs">{consultation.goals}</div></div>}
                  {consultation.observations && <div><p className="font-semibold text-gray-700 text-xs mb-1">Observações</p><div className="p-2 bg-gray-50 rounded-md text-gray-800 whitespace-pre-wrap text-xs">{consultation.observations}</div></div>}
                  {consultation.diet_plan && <div><p className="font-semibold text-gray-700 text-xs mb-1">Plano Alimentar</p><div className="p-2 bg-green-50 rounded-md text-gray-800 whitespace-pre-wrap text-xs">{consultation.diet_plan}</div></div>}
                </CardContent>
              </Card>
            )}
        </main>
        {/* ALTERAÇÃO: Diminuída a margem do topo do rodapé de mt-10 para mt-6 */}
        <footer className="mt-6 pt-3 text-center text-[10px] text-gray-400 border-t">
            Relatório gerado pela plataforma ProCuida.
        </footer>
    </div>
  );
});

export default ConsultationPDFLayout;
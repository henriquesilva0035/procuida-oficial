import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Weight, 
  Ruler, 
  TrendingUp, 
  TrendingDown, 
  Eye,
  Target
  // O ícone ChevronsDown não é mais necessário
} from 'lucide-react';
import ConsultationDetails from '@/components/ConsultationDetails';

// Funções auxiliares permanecem as mesmas
const formatDate = (dateString) => new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const getBMI = (w, h) => (w && h) ? (parseFloat(w) / Math.pow(parseFloat(h) / 100, 2)).toFixed(1) : null;
const getBMICategory = (bmi) => {
    if (!bmi) return null;
    const bmiValue = parseFloat(bmi);
    if (bmiValue < 18.5) return { label: 'Abaixo do peso', color: 'bg-blue-100 text-blue-800' };
    if (bmiValue < 25) return { label: 'Peso normal', color: 'bg-green-100 text-green-800' };
    if (bmiValue < 30) return { label: 'Sobrepeso', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Obesidade', color: 'bg-red-100 text-red-800' };
};
const getWeightTrend = (currentWeight, previousWeight) => {
    if (!previousWeight || !currentWeight) return null;
    const diff = parseFloat(currentWeight) - parseFloat(previousWeight);
    if (isNaN(diff)) return null;
    return {
      value: diff,
      trend: diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable'
    };
};

const ConsultationHistory = ({ consultations, userType }) => {
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  
  // --- LÓGICA ANTIGA (REMOVIDA) ---
  // const [visibleCount, setVisibleCount] = useState(3);

  if (!consultations || consultations.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma consulta encontrada</h3>
        <p className="text-gray-500">
          {userType === 'patient' 
            ? 'Você ainda não possui consultas registradas.'
            : 'Nenhuma consulta foi registrada ainda.'
          }
        </p>
      </div>
    );
  }

  // --- LÓGICA ANTIGA (REMOVIDA) ---
  // const visibleConsultations = consultations.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {/* ✅ ALTERAÇÃO: Mapeando diretamente 'consultations' em vez de 'visibleConsultations' */}
        {consultations.map((consultation, index) => {
          const currentMeasurements = consultation.measurements || {};
          const previousMeasurements = consultations[index + 1]?.measurements || {};
          
          const weightTrend = getWeightTrend(currentMeasurements.weight, previousMeasurements.weight);
          const bmi = getBMI(currentMeasurements.weight, currentMeasurements.height);
          const bmiCategory = bmi ? getBMICategory(bmi) : null;

          return (
            <motion.div key={consultation.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
              <Card className="card-hover">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">Consulta - {formatDate(consultation.date)}</CardTitle>
                      {consultation.patient_name && userType !== 'patient' && (<CardDescription>Paciente: {consultation.patient_name}</CardDescription>)}
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setSelectedConsultation(consultation)}><Eye className="w-4 h-4 mr-2" />Ver Detalhes</Button>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center space-x-2">
                      <Weight className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-600">Peso</p>
                        <div className="flex items-center space-x-1">
                          <span className="font-semibold">{currentMeasurements.weight || 'N/A'} kg</span>
                          {weightTrend && weightTrend.trend !== 'stable' && (
                            <div className="flex items-center">
                              {weightTrend.trend === 'up' && <TrendingUp className="w-3 h-3 text-red-500" />}
                              {weightTrend.trend === 'down' && <TrendingDown className="w-3 h-3 text-green-500" />}
                              <span className={`text-xs ${weightTrend.trend === 'up' ? 'text-red-500' : 'text-green-500'}`}>{weightTrend.value > 0 ? '+' : ''}{weightTrend.value.toFixed(1)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Ruler className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-600">Altura</p>
                        <span className="font-semibold">{currentMeasurements.height || 'N/A'} cm</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Target className="w-4 h-4 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-600">IMC</p>
                        <div className="flex flex-col items-start">
                          <span className="font-semibold">{bmi || 'N/A'}</span>
                          {bmiCategory && (
                            <Badge className={`text-xs mt-1 ${bmiCategory.color}`}>
                              {bmiCategory.label}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {consultation.goals && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">Objetivos:</p>
                      <p className="text-sm whitespace-pre-wrap">{consultation.goals}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* ✅ ALTERAÇÃO: O botão "Ver Mais" foi completamente removido. */}
      
      {selectedConsultation && (
        <ConsultationDetails
          consultation={selectedConsultation}
          onClose={() => setSelectedConsultation(null)}
        />
      )}
    </div>
  );
};

export default ConsultationHistory;
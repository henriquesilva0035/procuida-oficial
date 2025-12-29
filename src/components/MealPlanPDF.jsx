// src/components/MealPlanPDF.jsx

import React from 'react';
import { Apple, Clock, Utensils } from 'lucide-react';

// Este componente é desenhado fora da tela e serve como modelo para o PDF
const MealPlanPDF = React.forwardRef(({ plan, patientName }, ref) => {
  if (!plan) return null;

  return (
    <div ref={ref} className="p-8 bg-white text-gray-800 font-sans" style={{ width: '210mm' }}>
      <header className="flex justify-between items-center pb-4 border-b-2 border-green-600">
        <div>
          <h1 className="text-3xl font-bold text-green-700">Plano Alimentar</h1>
          <p className="text-lg text-gray-600">{plan.plan_name}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-lg">{patientName || 'Paciente'}</p>
          <p className="text-sm text-gray-500">
            Criado em: {new Date(plan.created_at).toLocaleDateString('pt-BR')}
          </p>
        </div>
      </header>

      <main className="mt-8 space-y-6">
        {(plan.schedule || []).map((meal) => (
          <div key={meal.id} className="p-1">
            <div className="flex items-center space-x-3 mb-3 pb-2 border-b border-gray-200">
              <Utensils className="w-6 h-6 text-green-600" />
              <div>
                {/* ALTERAÇÃO: Trocado 'text-xl' por 'text-lg' para diminuir o título da refeição */}
                <h2 className="font-bold text-lg text-gray-800">{meal.name}</h2>
                {meal.time && (
                  <p className="text-sm text-gray-500 flex items-center">
                    <Clock className="w-3 h-3 mr-1.5" />
                    Horário Sugerido: {meal.time}
                  </p>
                )}
              </div>
            </div>
            
            <div className="pl-4 space-y-2">
              {meal.foods.map((food) => (
                <div key={food.id} className="flex items-center justify-between p-2 bg-green-50/60 rounded-md">
                  <div className="flex items-center">
                    <Apple className="w-4 h-4 mr-3 text-green-500" />
                    <span className="font-medium text-base text-gray-700">{food.name}</span>
                  </div>
                  <span className="text-base text-gray-600">{food.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </main>

      <footer className="mt-12 pt-4 text-center text-xs text-gray-400 border-t">
        <p>Este é um plano alimentar gerado pela plataforma ProCuida. Siga sempre as orientações do seu nutricionista.</p>
      </footer>
    </div>
  );
});

export default MealPlanPDF;
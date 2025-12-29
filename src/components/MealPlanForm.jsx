// src/components/MealPlanForm.jsx

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { PlusCircle, Trash2, Clock, Utensils, Apple } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const MealPlanForm = ({ patient, onSubmit, onCancel }) => {
  const [planName, setPlanName] = useState('');
  const [schedule, setSchedule] = useState([
    { id: uuidv4(), name: 'Café da Manhã', time: '08:00', foods: [{ id: uuidv4(), name: '', quantity: '' }] }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddMeal = () => {
    setSchedule(prev => [...prev, {
      id: uuidv4(), name: `Refeição ${prev.length + 1}`, time: '', foods: [{ id: uuidv4(), name: '', quantity: '' }]
    }]);
  };

  const handleRemoveMeal = (mealId) => {
    setSchedule(prev => prev.filter(meal => meal.id !== mealId));
  };

  const handleMealChange = (mealId, field, value) => {
    setSchedule(prev => prev.map(meal => meal.id === mealId ? { ...meal, [field]: value } : meal));
  };

  const handleAddFood = (mealId) => {
    setSchedule(prev => prev.map(meal => {
      if (meal.id === mealId) {
        return { ...meal, foods: [...meal.foods, { id: uuidv4(), name: '', quantity: '' }] };
      }
      return meal;
    }));
  };
  
  const handleRemoveFood = (mealId, foodId) => {
    setSchedule(prev => prev.map(meal => {
        if (meal.id === mealId) {
            return { ...meal, foods: meal.foods.filter(food => food.id !== foodId) };
        }
        return meal;
    }));
  };

  const handleFoodChange = (mealId, foodId, field, value) => {
    setSchedule(prev => prev.map(meal => {
        if (meal.id === mealId) {
            const newFoods = meal.foods.map(food => 
                food.id === foodId ? { ...food, [field]: value } : food
            );
            return { ...meal, foods: newFoods };
        }
        return meal;
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!planName.trim()) {
      toast({ title: "Erro", description: "O nome do plano é obrigatório.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    const success = await onSubmit({
      patient_id: patient.id,
      plan_name: planName,
      schedule: schedule,
    });
    if (success) {
      onCancel();
    }
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="planName" className="text-lg font-semibold">Nome do Plano</Label>
        <Input id="planName" value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="Ex: Dieta para ganho de massa" required />
      </div>

      <div className="space-y-4">
        {schedule.map((meal, mealIndex) => (
          <motion.div key={meal.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: mealIndex * 0.05 }}>
            <Card className="bg-slate-50">
              <CardHeader className="p-4 bg-slate-100 flex flex-row items-center justify-between">
                <div className="flex items-center gap-4 flex-grow">
                   <Utensils className="w-5 h-5 text-slate-600" />
                   <Input value={meal.name} onChange={(e) => handleMealChange(meal.id, 'name', e.target.value)} className="text-md font-semibold border-0 p-0 h-auto bg-transparent focus-visible:ring-0" />
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-500" />
                  <Input type="time" value={meal.time} onChange={(e) => handleMealChange(meal.id, 'time', e.target.value)} className="border-0 p-1 h-auto bg-transparent focus-visible:ring-0 w-24" />
                   {schedule.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-700" onClick={() => handleRemoveMeal(meal.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                   )}
                </div>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                {meal.foods.map((food, foodIndex) => (
                    <motion.div key={food.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
                        <Apple className="w-4 h-4 text-slate-400" />
                        <Input placeholder="Alimento" value={food.name} onChange={(e) => handleFoodChange(meal.id, food.id, 'name', e.target.value)} className="flex-grow"/>
                        <Input placeholder="Quantidade" value={food.quantity} onChange={(e) => handleFoodChange(meal.id, food.id, 'quantity', e.target.value)} className="w-48"/>
                        {meal.foods.length > 1 && (
                            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700 shrink-0" onClick={() => handleRemoveFood(meal.id, food.id)}>
                                <Trash2 className="w-4 h-4"/>
                            </Button>
                        )}
                    </motion.div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => handleAddFood(meal.id)} className="mt-2">
                    <PlusCircle className="w-4 h-4 mr-2"/> Adicionar Alimento
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        <Button type="button" variant="secondary" onClick={handleAddMeal} className="w-full">
          <PlusCircle className="w-4 h-4 mr-2" /> Adicionar Refeição
        </Button>
      </div>

      <div className="flex justify-end space-x-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={isSubmitting} className="bg-green-600 hover:bg-green-700">
          {isSubmitting ? 'Salvando...' : 'Salvar Plano Alimentar'}
        </Button>
      </div>
    </form>
  );
};

export default MealPlanForm;
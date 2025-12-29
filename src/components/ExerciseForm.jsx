import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';

const muscleGroups = [
  "Peito", "Costas", "Ombros", "Bíceps", "Tríceps", "Pernas (Quadríceps)", 
  "Pernas (Posteriores)", "Glúteos", "Panturrilhas", "Abdômen", "Cardio", "Outro"
];

const ExerciseForm = ({ onSubmit, initialData = null }) => {
  const [formData, setFormData] = useState(initialData || {
    name: '',
    muscleGroup: '',
    description: '',
    videoUrl: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.muscleGroup) {
      toast({
        title: "Erro de Validação",
        description: "Nome do exercício e grupo muscular são obrigatórios.",
        variant: "destructive"
      });
      return;
    }
    const success = onSubmit(formData);
    if (success !== false) {
      if (!initialData) { 
        setFormData({ name: '', muscleGroup: '', description: '', videoUrl: '' });
      }
       toast({
        title: initialData ? "Exercício Atualizado!" : "Exercício Adicionado!",
        description: `${formData.name} foi salvo com sucesso.`
      });
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl text-gradient-blue">{initialData ? "Editar Exercício" : "Adicionar Novo Exercício"}</CardTitle>
          <CardDescription>Preencha os detalhes do exercício.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="exerciseName">Nome do Exercício</Label>
              <Input id="exerciseName" placeholder="Ex: Supino Reto" value={formData.name} onChange={(e) => handleChange('name', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="muscleGroup">Grupo Muscular Principal</Label>
              <select 
                id="muscleGroup" 
                value={formData.muscleGroup} 
                onChange={(e) => handleChange('muscleGroup', e.target.value)} 
                className="w-full px-3 py-2 border border-input rounded-md text-sm"
                required
              >
                <option value="" disabled>Selecione um grupo muscular</option>
                {muscleGroups.map(group => <option key={group} value={group}>{group}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Descrição/Instruções</Label>
              <textarea
                id="description"
                className="w-full min-h-[80px] px-3 py-2 border border-input rounded-md text-sm"
                placeholder="Como realizar o exercício, dicas de postura, etc."
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="videoUrl">URL do Vídeo Demonstrativo (Opcional)</Label>
              <Input id="videoUrl" type="url" placeholder="https://youtube.com/watch?v=exemplo" value={formData.videoUrl} onChange={(e) => handleChange('videoUrl', e.target.value)} />
            </div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">{initialData ? "Salvar Alterações" : "Adicionar Exercício"}</Button>
            </motion.div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ExerciseForm;
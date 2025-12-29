import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
// Removido 'X' pois o Dialog já tem um botão de fechar.
import { PlusCircle, Trash2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from '@/components/ui/use-toast';

// Removida a prop 'onCancel', o Dialog gerencia o fechamento.
const FollowUpFormCreator = ({ onSubmit }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState([{ id: 'q1', text: '', type: 'text' }]);

  const handleAddQuestion = () => {
    setQuestions([...questions, { id: `q${Date.now()}`, text: '', type: 'text' }]);
  };

  const handleRemoveQuestion = (id) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleQuestionChange = (id, field, value) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, [field]: value } : q));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast({ title: "Erro", description: "O título do formulário é obrigatório.", variant: "destructive" });
      return;
    }
    if (questions.some(q => !q.text.trim())) {
      toast({ title: "Erro", description: "Todas as perguntas devem ter um texto.", variant: "destructive" });
      return;
    }
    onSubmit({ title, description, questions });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="formTitle">Título do Formulário</Label>
        <Input id="formTitle" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Acompanhamento Semanal" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="formDescription">Descrição (Opcional)</Label>
        <Textarea id="formDescription" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Instruções ou contexto para o paciente" />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Perguntas</h3>
        {questions.map((q, index) => (
          <motion.div 
            key={q.id} 
            className="p-4 border rounded-md space-y-3 bg-slate-50"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className="flex justify-between items-center">
              <Label htmlFor={`q-${q.id}-text`}>Pergunta {index + 1}</Label>
              {questions.length > 1 && (
                <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveQuestion(q.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 className="h-4 w-4 mr-1" /> Remover
                </Button>
              )}
            </div>
            <Input
              id={`q-${q.id}-text`}
              value={q.text}
              onChange={(e) => handleQuestionChange(q.id, 'text', e.target.value)}
              placeholder="Digite o texto da pergunta"
              required
            />
            <div className="space-y-1">
              <Label htmlFor={`q-${q.id}-type`}>Tipo de Resposta</Label>
              <Select value={q.type} onValueChange={(value) => handleQuestionChange(q.id, 'type', value)}>
                <SelectTrigger id={`q-${q.id}-type`}>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Texto Livre</SelectItem>
                  <SelectItem value="rating">Avaliação (1-5)</SelectItem>
                  <SelectItem value="yes_no">Sim/Não</SelectItem>
                  <SelectItem value="file">Anexo de Arquivo/Foto</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </motion.div>
        ))}
        <Button type="button" variant="outline" onClick={handleAddQuestion} className="w-full">
          <PlusCircle className="h-4 w-4 mr-2" /> Adicionar Pergunta
        </Button>
      </div>
      
      {/* Botões de ação agora ficam no final do formulário. O botão Cancelar não é mais necessário aqui. */}
      <div className="flex justify-end space-x-2 pt-4 border-t">
        <Button type="submit">Salvar Formulário</Button>
      </div>
    </form>
  );
};

export default FollowUpFormCreator;
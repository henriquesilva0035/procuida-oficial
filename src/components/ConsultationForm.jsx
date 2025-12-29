import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const ConsultationForm = ({ onSubmit, patients, currentPatientId }) => {
  
  const initialState = {
    patientId: currentPatientId || '',
    weight: '', height: '', bodyFat: '', muscleMass: '',
    waist: '', hip: '', arm: '', chest: '', thigh: '', calf: '',
    triceps_skinfold: '', subscapular_skinfold: '', suprailiac_skinfold: '', abdominal_skinfold: '', thigh_skinfold: '',
    // --- LINHA ANTIGA (COMENTADA PARA REFERÊNCIA) ---
    // goals: '', observations: '', dietPlan: ''
    // --- CÓDIGO NOVO E CORRIGIDO ---
    goals: '', observations: ''
  };

  const [formData, setFormData] = useState(initialState);

  useEffect(() => {
    if (currentPatientId) {
      setFormData(prev => ({ ...prev, patientId: currentPatientId }));
    }
  }, [currentPatientId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patientId) {
      toast({ title: "Erro", description: "Por favor, selecione um paciente.", variant: "destructive" });
      return;
    }
    const success = await onSubmit(formData);
    if (success) {
      toast({ title: "Consulta registrada!", description: "Os dados foram salvos com sucesso."});
      setFormData(initialState);
    }
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };
  
  const handlePatientSelect = (patientId) => {
    setFormData(prev => ({...prev, patientId: patientId}));
  };

  const patientName = patients.find(p => p.id === formData.patientId)?.name || 'um Paciente';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {!currentPatientId && (
          <div className="space-y-2">
            <Label htmlFor="patient-select">Selecione o Paciente</Label>
            <Select onValueChange={handlePatientSelect} value={formData.patientId}>
              <SelectTrigger id="patient-select"><SelectValue placeholder="Escolha um paciente..." /></SelectTrigger>
              <SelectContent>
                {patients.length > 0 ? (
                  patients.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)
                ) : (
                  <p className="p-2 text-sm text-gray-500">Nenhum paciente.</p>
                )}
              </SelectContent>
            </Select>
          </div>
        )}

        <Section title="Medidas Básicas">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Peso (kg)" id="weight" type="number" step="0.1" value={formData.weight} onChange={handleChange} />
            <Field label="Altura (cm)" id="height" type="number" value={formData.height} onChange={handleChange} />
          </div>
        </Section>
        
        <Section title="Circunferências (cm)">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Field label="Cintura" id="waist" type="number" value={formData.waist} onChange={handleChange} />
            <Field label="Quadril" id="hip" type="number" value={formData.hip} onChange={handleChange} />
            <Field label="Braço" id="arm" type="number" value={formData.arm} onChange={handleChange} />
            <Field label="Tórax" id="chest" type="number" value={formData.chest} onChange={handleChange} />
            <Field label="Coxa" id="thigh" type="number" value={formData.thigh} onChange={handleChange} />
            <Field label="Panturrilha" id="calf" type="number" value={formData.calf} onChange={handleChange} />
          </div>
        </Section>
        
        <Section title="Dobras Cutâneas (mm)">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Field label="Tríceps" id="triceps_skinfold" type="number" value={formData.triceps_skinfold} onChange={handleChange} />
            <Field label="Subescapular" id="subscapular_skinfold" type="number" value={formData.subscapular_skinfold} onChange={handleChange} />
            <Field label="Supra-ilíaca" id="suprailiac_skinfold" type="number" value={formData.suprailiac_skinfold} onChange={handleChange} />
            <Field label="Abdominal" id="abdominal_skinfold" type="number" value={formData.abdominal_skinfold} onChange={handleChange} />
            <Field label="Coxa" id="thigh_skinfold" type="number" value={formData.thigh_skinfold} onChange={handleChange} />
          </div>
        </Section>

        <Section title="Anotações e Plano">
            <FieldLargeText label="Objetivos do Paciente" id="goals" value={formData.goals} onChange={handleChange} />
            <FieldLargeText label="Observações Gerais" id="observations" value={formData.observations} onChange={handleChange} />
            {/* --- LINHA ANTIGA (COMENTADA PARA REFERÊNCIA) --- */}
            {/* <FieldLargeText label="Plano Alimentar" id="dietPlan" value={formData.dietPlan} onChange={handleChange} /> */}
        </Section>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} >
          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-base">Salvar Consulta</Button>
        </motion.div>
      </form>
    </motion.div>
  );
};

// Componentes auxiliares para deixar o formulário mais limpo
const Section = ({ title, children }) => (
  <div className="space-y-4 pt-4 border-t">
    <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
    {children}
  </div>
);
const Field = ({ label, id, ...props }) => (
  <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    <Input id={id} {...props} />
  </div>
);
const FieldLargeText = ({ label, id, ...props }) => (
    <div className="space-y-2">
        <Label htmlFor={id}>{label}</Label>
        <Textarea id={id} className="min-h-[120px]" {...props} />
    </div>
);


export default ConsultationForm;
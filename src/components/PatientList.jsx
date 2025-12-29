
import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Users, 
  Calendar, 
  TrendingUp, 
  TrendingDown,
  Eye,
  Activity
} from 'lucide-react';

const PatientList = ({ 
    consultations, 
    trainingPlans,
    patients: initialPatients, 
    onViewPatientProfile, 
    userAccounts, 
    currentUserProfessionalId, 
    professionalType 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const patientsWithDetails = useMemo(() => {
    return initialPatients.map(patientAccount => {
      let details = {
        ...patientAccount,
        avatar: patientAccount.avatar || `https://avatar.iran.liara.run/username?username=${encodeURIComponent(patientAccount.name)}`,
        lastConsultationDate: null,
        lastWeight: null,
        totalConsultations: 0,
        consultationHistory: [],
        lastTrainingPlanDate: null,
        totalTrainingPlans: 0,
      };

      if (professionalType === 'nutritionist' && consultations) {
        const patientConsultations = consultations
          .filter(c => c.patient_id === patientAccount.id && c.nutritionist_id === currentUserProfessionalId)
          .sort((a, b) => new Date(b.date) - new Date(a.date));
        
        details.consultationHistory = patientConsultations;
        details.totalConsultations = patientConsultations.length;
        if (patientConsultations.length > 0) {
          details.lastConsultationDate = patientConsultations[0].date;
          details.lastWeight = patientConsultations[0].weight;
        }
      }

      if (professionalType === 'personal' && trainingPlans) {
        const patientPlans = trainingPlans
          .filter(p => p.patient_id === patientAccount.id && p.personal_id === currentUserProfessionalId)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        
        details.totalTrainingPlans = patientPlans.length;
        if (patientPlans.length > 0) {
          details.lastTrainingPlanDate = patientPlans[0].created_at;
        }
      }
      return details;
    }).sort((a, b) => {
        const dateA = professionalType === 'nutritionist' ? a.lastConsultationDate : a.lastTrainingPlanDate;
        const dateB = professionalType === 'nutritionist' ? b.lastConsultationDate : b.lastTrainingPlanDate;
        return new Date(dateB || 0) - new Date(dateA || 0);
    });
  }, [initialPatients, consultations, trainingPlans, currentUserProfessionalId, professionalType]);

  
  const filteredPatients = patientsWithDetails.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (patient.email && patient.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getWeightTrend = (patientConsultations) => {
    if (!patientConsultations || patientConsultations.length < 2) return null;
    const current = parseFloat(patientConsultations[0].weight);
    const previous = parseFloat(patientConsultations[1].weight);
    if (isNaN(current) || isNaN(previous)) return null;
    const diff = current - previous;
    return { value: diff, trend: diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable' };
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (patientsWithDetails.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12">
        <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
          <Users className="w-12 h-12 text-blue-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Nenhum {professionalType === 'nutritionist' ? 'paciente' : 'aluno'} encontrado</h3>
        <p className="text-gray-500">Registre novas {professionalType === 'nutritionist' ? 'consultas' : 'planos de treino'} para começar.</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center p-1">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input placeholder="Buscar por nome ou email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 shadow-sm border-blue-200 focus:border-blue-500 focus:ring-blue-500" />
        </div>
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center space-x-1.5"><Users className="w-4 h-4 text-blue-500" /><span>{patientsWithDetails.length} {professionalType === 'nutritionist' ? 'pacientes' : 'alunos'}</span></div>
          <div className="flex items-center space-x-1.5"><Activity className="w-4 h-4 text-blue-500" /><span>{professionalType === 'nutritionist' ? `${consultations?.filter(c => c.nutritionist_id === currentUserProfessionalId).length || 0} consultas` : `${trainingPlans?.filter(tp => tp.personal_id === currentUserProfessionalId).length || 0} planos`}</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.map((patient, index) => {
          const weightTrend = professionalType === 'nutritionist' ? getWeightTrend(patient.consultationHistory) : null;
          return (
            <motion.div key={patient.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} >
              <Card className="card-hover h-full flex flex-col shadow-xl border border-blue-100">
                <CardHeader className="pb-4 bg-blue-50 rounded-t-lg">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12 border-2 border-blue-300">
                      <AvatarImage src={patient.avatar} alt={patient.name} />
                      <AvatarFallback className="text-lg">{patient.name.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 overflow-hidden">
                      <CardTitle className="text-lg truncate text-gray-800" title={patient.name}>{patient.name}</CardTitle>
                      <CardDescription className="truncate text-blue-600" title={patient.email}>
                        {patient.email || (professionalType === 'nutritionist' ? `${patient.totalConsultations} consulta${patient.totalConsultations !== 1 ? 's' : ''}` : `${patient.totalTrainingPlans} plano${patient.totalTrainingPlans !== 1 ? 's' : ''}`)}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 flex-grow p-5">
                  {(professionalType === 'nutritionist' && patient.lastConsultationDate) || (professionalType === 'personal' && patient.lastTrainingPlanDate) ? (
                    <>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div><p className="text-gray-500">{professionalType === 'nutritionist' ? 'Últ. Consulta' : 'Últ. Plano'}</p><p className="font-semibold text-gray-700">{formatDate(professionalType === 'nutritionist' ? patient.lastConsultationDate : patient.lastTrainingPlanDate)}</p></div>
                        {professionalType === 'nutritionist' && (<div><p className="text-gray-500">Peso Atual</p><div className="flex items-center space-x-1"><span className="font-semibold text-gray-700">{patient.lastWeight || 'N/A'}kg</span>{weightTrend && (<div className="flex items-center">{weightTrend.trend === 'up' && (<TrendingUp className="w-3 h-3 text-red-500" />)}{weightTrend.trend === 'down' && (<TrendingDown className="w-3 h-3 text-green-500" />)}</div>)}</div></div>)}
                        {professionalType === 'personal' && (<div><p className="text-gray-500">Planos</p><p className="font-semibold text-gray-700">{patient.totalTrainingPlans}</p></div>)}
                      </div>
                      {professionalType === 'nutritionist' && weightTrend && (<div className="p-2.5 bg-slate-50 rounded-md"><div className="flex items-center justify-between text-sm"><span className="text-gray-600">Variação de Peso</span><Badge variant={weightTrend.trend === 'up' ? 'destructive' : weightTrend.trend === 'down' ? 'default' : 'secondary'} className={`${weightTrend.trend === 'down' ? 'bg-green-100 text-green-700 border-green-200' : weightTrend.trend === 'up' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-gray-100 text-gray-700 border-gray-200'}`}>{weightTrend.value > 0 ? '+' : ''}{weightTrend.value.toFixed(1)}kg</Badge></div></div>)}
                    </>
                  ) : (<div className="text-sm text-gray-500 p-3 bg-slate-50 rounded-md">Nenhuma {professionalType === 'nutritionist' ? 'consulta registrada' : 'plano de treino registrado'} ainda.</div>)}
                </CardContent>
                <div className="p-5 pt-0">
                  <Button variant="outline" className="w-full border-blue-500 text-blue-600 hover:bg-blue-50 hover:text-blue-700" size="sm" onClick={() => onViewPatientProfile(patient)}><Eye className="w-4 h-4 mr-2" />Ver Perfil</Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
      {filteredPatients.length === 0 && searchTerm && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8"><p className="text-gray-500">Nenhum {professionalType === 'nutritionist' ? 'paciente' : 'aluno'} encontrado para "{searchTerm}"</p></motion.div>)}
    </div>
  );
};

export default PatientList;

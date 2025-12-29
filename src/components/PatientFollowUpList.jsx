import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { FileText, CheckCircle2, Clock, User, Paperclip, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from '@/components/ui/use-toast';

const PatientFollowUpList = ({ requests, forms, onSubmitResponse, isNutritionistView = false, userAccounts, supabase, deleteFollowUpRequest }) => {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [patientNotes, setPatientNotes] = useState('');
  const [selectedFiles, setSelectedFiles] = useState({});
  const [isUploading, setIsUploading] = useState(false);

  const getFormById = (formId) => {
    if (!formId || !forms) return null;
    const trimmedFormId = String(formId).trim();
    return forms.find(f => String(f.id).trim() === trimmedFormId);
  };

  const selectedForm = useMemo(() => {
    if (!selectedRequest) return null;
    return getFormById(selectedRequest.form_id);
  }, [selectedRequest, forms]);

  const handleOpenResponseDialog = (request) => {
    setSelectedRequest(request);
    setSelectedFiles({});
    setAnswers(request.answers || {});
    setPatientNotes(request.patient_notes || '');
  };

  const handleFileChange = (questionId, event) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "Arquivo muito grande", description: "Por favor, selecione um arquivo menor que 5MB.", variant: "destructive" });
        return;
      }
      setSelectedFiles(prev => ({ ...prev, [questionId]: file }));
    }
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (!selectedRequest || !selectedForm) return;

    const nonFileQuestions = selectedForm.questions.filter(q => q.type !== 'file');
    const allAnswered = nonFileQuestions.every(q => answers[q.id] !== undefined && answers[q.id] !== '');
    if (!allAnswered && !isNutritionistView) {
      toast({ title: "Erro", description: "Por favor, responda todas as perguntas de texto, sim/não ou avaliação.", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    const finalAnswers = { ...answers };

    for (const questionId in selectedFiles) {
      const file = selectedFiles[questionId];
      try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${questionId}.${fileExt}`;
        const filePath = `public/${selectedRequest.patient_id}/${fileName}`;
        
        let { error: uploadError } = await supabase.storage.from('follow-up-photos').upload(filePath, file, {upsert: true,});
        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from('follow-up-photos').getPublicUrl(filePath);
        finalAnswers[questionId] = { url: data.publicUrl, name: file.name, uploaded_at: new Date().toISOString() };
      } catch (error) {
        toast({ title: "Erro no Upload", description: `Não foi possível enviar o arquivo. Tente novamente.`, variant: "destructive" });
        setIsUploading(false);
        return;
      }
    }

    const success = await onSubmitResponse({ 
      requestId: selectedRequest.id, 
      answers: finalAnswers,
      patientNotes,
    });

    if (success) {
      setSelectedRequest(null);
      setSelectedFiles({});
    }
    setIsUploading(false);
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (!requests || requests.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-500">Nenhum formulário de acompanhamento enviado ainda.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((request, index) => {
        const form = getFormById(request.form_id);
        if (!form) {
            console.warn(`Formulário com ID ${request.form_id} não encontrado para a requisição ${request.id}`);
            return null;
        };
        const patient = userAccounts?.find(acc => acc.id === request.patient_id);

        return (
          <motion.div key={request.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{form.title || "Formulário sem título"}</CardTitle>
                    {isNutritionistView && patient && (
                        <CardDescription className='flex items-center text-sm text-gray-600 mt-1'>
                            <User className="h-4 w-4 mr-1.5" />
                            <span>Para: {patient.name}</span>
                        </CardDescription>
                    )}
                  </div>
                  <Badge variant={request.status === 'submitted' ? 'default' : 'secondary'} className={request.status === 'submitted' ? 'bg-green-600 text-white' : ''}>
                    {request.status === 'submitted' ? <CheckCircle2 className="h-4 w-4 mr-1" /> : <Clock className="h-4 w-4 mr-1" />}
                    {request.status === 'submitted' ? 'Respondido' : 'Pendente'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">{form.description}</p>
                <div className="flex items-end justify-between">
                    <div className="flex items-center gap-2">
                        <Dialog open={selectedRequest?.id === request.id} onOpenChange={(isOpen) => !isOpen && setSelectedRequest(null)}>
                            <DialogTrigger asChild>
                            <Button variant="outline" onClick={() => handleOpenResponseDialog(request)}>
                                {request.status === 'submitted' ? (isNutritionistView ? 'Ver Respostas' : 'Ver Suas Respostas') : 'Responder'}
                            </Button>
                            </DialogTrigger>
                            {selectedForm && (
                                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                                    <DialogHeader>
                                      <DialogTitle>{selectedForm.title}</DialogTitle>
                                      <DialogDescription>
                                        {isNutritionistView && selectedRequest.status === 'submitted' ? `Respostas de ${patient?.name || 'Paciente'}:` : 
                                         (selectedRequest.status === 'pending' ? 'Por favor, responda às perguntas abaixo.' : 'Suas respostas:')}
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4 py-4">
                                      {selectedForm.questions.map((q, qIndex) => (
                                        <div key={q.id} className="p-3 border rounded-md bg-slate-50">
                                          <Label className="font-semibold text-sm mb-1 block">{qIndex + 1}. {q.text}</Label>
                                          
                                          {q.type === 'text' && ( <Textarea value={answers[q.id] || ''} onChange={(e) => handleAnswerChange(q.id, e.target.value)} readOnly={isNutritionistView || selectedRequest.status === 'submitted'} /> )}
                                          
                                          {q.type === 'rating' && (
                                            <div className="flex space-x-2">
                                              {[1, 2, 3, 4, 5].map(val => (
                                                <Button
                                                  key={val} type="button"
                                                  variant={answers[q.id] === val ? 'default' : 'outline'}
                                                  size="sm"
                                                  onClick={() => !isNutritionistView && selectedRequest.status !== 'submitted' && handleAnswerChange(q.id, val)}
                                                  className={isNutritionistView || selectedRequest.status === 'submitted' ? 'cursor-not-allowed opacity-70' : ''}
                                                >{val}</Button>
                                              ))}
                                            </div>
                                          )}
                                          
                                          {q.type === 'yes_no' && (
                                            <RadioGroup value={String(answers[q.id] || '')} onValueChange={(value) => handleAnswerChange(q.id, value)} disabled={isNutritionistView || selectedRequest.status === 'submitted'}>
                                              <div className="flex items-center space-x-2"><RadioGroupItem value="sim" id={`${q.id}-sim`} /><Label htmlFor={`${q.id}-sim`}>Sim</Label></div>
                                              <div className="flex items-center space-x-2"><RadioGroupItem value="nao" id={`${q.id}-nao`} /><Label htmlFor={`${q.id}-nao`}>Não</Label></div>
                                            </RadioGroup>
                                          )}
                                          
                                          {q.type === 'file' && (
                                            <div>
                                              <Input id={q.id} type="file" accept="image/*,application/pdf" onChange={(e) => handleFileChange(q.id, e)} className="text-sm" disabled={isNutritionistView || selectedRequest.status === 'submitted'} />
                                              {answers[q.id]?.url && (<div className="mt-2"><a href={answers[q.id].url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">Ver anexo enviado</a></div>)}
                                              {selectedFiles[q.id] && !answers[q.id]?.url && (<div className="mt-2 text-xs text-gray-600 flex items-center"><Paperclip className="h-3 w-3 mr-1"/>Arquivo selecionado: {selectedFiles[q.id].name}</div>)}
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                      <div className="p-3 border rounded-md bg-slate-50">
                                        <Label htmlFor="patientNotes" className="font-semibold text-sm mb-1 block">Observações Adicionais</Label>
                                        <Textarea id="patientNotes" value={patientNotes} onChange={(e) => setPatientNotes(e.target.value)} readOnly={isNutritionistView || selectedRequest.status === 'submitted'}/>
                                      </div>
                                    </div>
                                    <DialogFooter>
                                      <DialogClose asChild><Button variant="outline">Fechar</Button></DialogClose>
                                      {selectedRequest.status === 'pending' && !isNutritionistView && (
                                        <Button onClick={handleSubmit} disabled={isUploading}>
                                          {isUploading ? 'Enviando...' : 'Enviar Respostas'}
                                        </Button>
                                      )}
                                    </DialogFooter>
                                </DialogContent>
                            )}
                        </Dialog>
                        
                        {isNutritionistView && (
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-100 h-9 w-9">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Tem certeza que deseja apagar esta solicitação de acompanhamento para "{patient?.name}"? Esta ação não pode ser desfeita.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => deleteFollowUpRequest(request.id)}>Excluir</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                    </div>
                  
                  <div className="text-right text-xs text-gray-500">
                    <p>Enviado em: {formatDate(request.sent_at)}</p>
                    {request.status === 'submitted' && (<p className="text-green-600 font-medium">Respondido em: {formatDate(request.submitted_at)}</p>)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
};

export default PatientFollowUpList;
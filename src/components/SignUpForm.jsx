// src/components/SignUpForm.jsx

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye, EyeOff, CheckCircle } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { Checkbox } from "@/components/ui/checkbox";

const SignUpForm = ({ onNavigateToLogin, findProfessionalByCode, supabase, onSignUpSuccess }) => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', sex: '', age: '',
  });
  const [userType, setUserType] = useState('patient');
  const [professionalRoles, setProfessionalRoles] = useState({
    nutritionist: false,
    personal_trainer: false,
  });
  const [professionalLicense, setProfessionalLicense] = useState({
    crn: '',
    cref: '',
  });

  const [professionalCode, setProfessionalCode] = useState('');
  const [foundProfessional, setFoundProfessional] = useState(null);
  const [isCodeValidated, setIsCodeValidated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (field, value) => {
    setFormData(prev => ({...prev, [field]: value}));
  }

  const handleRoleChange = (role) => {
    setProfessionalRoles(prev => ({
        ...prev,
        [role]: !prev[role]
    }));
  };

  const handleCodeCheck = async () => {
    setIsLoading(true);
    const professional = await findProfessionalByCode(professionalCode);
    if (professional) {
      setFoundProfessional(professional);
      setIsCodeValidated(true);
      toast({ title: "Profissional Encontrado!", description: `Você será vinculado a ${professional.name}.`});
    } else {
        toast({ title: "Código Inválido", description: "Nenhum profissional encontrado com este código.", variant: "destructive" });
        setFoundProfessional(null);
        setIsCodeValidated(false);
    }
    setIsLoading(false);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let professionalToLink = null;
      // ✅ CORREÇÃO: Lógica de obrigatoriedade restaurada
      if (userType === 'patient') {
        if (!isCodeValidated || !foundProfessional) {
          throw new Error("É obrigatório validar o código de um profissional para se registar.");
        }
        professionalToLink = foundProfessional;
      }
      
      const rolesToSave = [];
      if (userType === 'professional') {
          if (professionalRoles.nutritionist) rolesToSave.push('nutritionist');
          if (professionalRoles.personal_trainer) rolesToSave.push('personal_trainer');
          if (rolesToSave.length === 0) {
              throw new Error("Selecione pelo menos uma função profissional.");
          }
      }

      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (signUpError) throw signUpError;
      if (!authData.user) throw new Error("A conta de autenticação não retornou um utilizador.");

      let referralCodeNutri = null;
      let referralCodePersonal = null;

      if (userType === 'professional') {
        if (rolesToSave.includes('nutritionist')) {
          referralCodeNutri = Math.floor(1000 + Math.random() * 9000).toString();
        }
        if (rolesToSave.includes('personal_trainer')) {
          referralCodePersonal = Math.floor(1000 + Math.random() * 9000).toString();
          while (referralCodePersonal === referralCodeNutri) {
            referralCodePersonal = Math.floor(1000 + Math.random() * 9000).toString();
          }
        }
      }
      
      const newProfileData = {
        id: authData.user.id,
        name: formData.name,
        email: formData.email,
        type: userType === 'patient' ? 'patient' : 'professional', 
        roles: rolesToSave.length > 0 ? rolesToSave : null,
        sex: formData.sex || null,
        age: formData.age ? parseInt(formData.age, 10) : null,
        professional_license: rolesToSave.includes('nutritionist') ? professionalLicense.crn : 
                                rolesToSave.includes('personal_trainer') ? professionalLicense.cref : null,
        referral_code_nutri: referralCodeNutri,
        referral_code_personal: referralCodePersonal,
        nutritionist_id: professionalToLink?.roles?.includes('nutritionist') ? professionalToLink.id : null,
        personal_id: professionalToLink?.roles?.includes('personal_trainer') ? professionalToLink.id : null,
      };
      
      const { error: profileError } = await supabase.from('user_accounts').insert(newProfileData);

      if (profileError) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) await supabase.auth.admin.deleteUser(user.id);
        throw profileError;
      }

      toast({ title: "Conta Criada com Sucesso!", description: "Seja Bem vindo à Plataforma" });
      onNavigateToLogin();
      onSignUpSuccess?.();

    } catch (error) {
      console.error("Erro detalhado no cadastro:", error);
      toast({ title: "Erro ao criar conta", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <Card className="glass-effect">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-slate-800">Criar Nova Conta</CardTitle>
            <CardDescription className="text-slate-600">Junte-se à plataforma ProCuida.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                  <Label className="text-slate-700 font-semibold">Nome Completo</Label>
                  <Input id="name" value={formData.name} onChange={handleInputChange} required />
              </div>
              <div className="space-y-2">
                  <Label className="text-slate-700 font-semibold">Email</Label>
                  <Input id="email" type="email" value={formData.email} onChange={handleInputChange} required />
              </div>
              <div className="space-y-2 relative">
                  <Label className="text-slate-700 font-semibold">Senha</Label>
                  <Input id="password" type={showPassword ? "text" : "password"} value={formData.password} onChange={handleInputChange} required />
                  <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-7 z-10" onClick={() => setShowPassword(!showPassword)}><Eye className="h-4 w-4 text-slate-500" /></Button>
              </div>

              <Tabs value={userType} onValueChange={setUserType} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="patient">Sou Paciente / Aluno</TabsTrigger>
                  <TabsTrigger value="professional">Sou Profissional</TabsTrigger>
                </TabsList>
                
                <TabsContent value="patient" className="pt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-slate-700 font-semibold">Sexo</Label>
                            <Select onValueChange={(value) => handleSelectChange('sex', value)} value={formData.sex}>
                                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                                <SelectContent><SelectItem value="masculino">Masculino</SelectItem><SelectItem value="feminino">Feminino</SelectItem></SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-700 font-semibold">Idade</Label>
                            <Input id="age" type="number" value={formData.age} onChange={handleInputChange} />
                        </div>
                    </div>
                    <div className="space-y-2 p-4 border border-blue-200 rounded-lg bg-blue-50/50">
                        {/* ✅ CORREÇÃO: Texto alterado para 'Obrigatório' */}
                        <Label className="text-blue-800 font-semibold">Código do Profissional (Obrigatório)</Label>
                        <div className="flex gap-2">
                            <Input id="professionalCode" placeholder="1234" maxLength="4" value={professionalCode} onChange={(e) => setProfessionalCode(e.target.value)} disabled={isCodeValidated} />
                            <Button type="button" onClick={handleCodeCheck} disabled={professionalCode.length !== 4 || isCodeValidated || isLoading}>{isLoading ? '...' : (isCodeValidated ? <CheckCircle /> : 'Verificar')}</Button>
                        </div>
                        {isCodeValidated && foundProfessional && (<p className="text-sm text-green-700 font-medium mt-2">Vinculado a: {foundProfessional.name}</p>)}
                    </div>
                </TabsContent>

                <TabsContent value="professional" className="pt-4 space-y-4">
                    <div className="space-y-3 p-4 border rounded-lg bg-white/20">
                        <Label className="font-semibold text-slate-800">Quais são as suas funções?</Label>
                        <Label className="flex items-center space-x-3 font-medium cursor-pointer p-2 rounded-md hover:bg-white/20">
                            <Checkbox id="role-nutri" checked={professionalRoles.nutritionist} onCheckedChange={() => handleRoleChange('nutritionist')} />
                            <span>Nutricionista</span>
                        </Label>
                        {professionalRoles.nutritionist && (
                            <div className="pl-6 space-y-1 animate-in fade-in">
                                <Label htmlFor="crn" className="text-xs text-slate-600">CRN (Obrigatório)</Label>
                                <Input id="crn" value={professionalLicense.crn} onChange={(e) => setProfessionalLicense(p => ({...p, crn: e.target.value}))} required />
                            </div>
                        )}
                        <Label className="flex items-center space-x-3 font-medium cursor-pointer p-2 rounded-md hover:bg-white/20">
                            <Checkbox id="role-personal" checked={professionalRoles.personal_trainer} onCheckedChange={() => handleRoleChange('personal_trainer')} />
                            <span>Personal Trainer</span>
                        </Label>
                        {professionalRoles.personal_trainer && (
                            <div className="pl-6 space-y-1 animate-in fade-in">
                                <Label htmlFor="cref" className="text-xs text-slate-600">CREF (Obrigatório)</Label>
                                <Input id="cref" value={professionalLicense.cref} onChange={(e) => setProfessionalLicense(p => ({...p, cref: e.target.value}))} required />
                            </div>
                        )}
                    </div>
                </TabsContent>
              </Tabs>
              
              <Button type="submit" className="w-full bg-blue-600 text-white font-semibold" disabled={isLoading}>
                {isLoading ? 'A criar conta...' : 'Criar Conta'}
              </Button>
              
              <p className="mt-4 text-center text-sm text-slate-600">
                Já tem uma conta?{' '}
                <Button type="button" variant="link" className="p-0 text-blue-600 font-bold hover:underline" onClick={onNavigateToLogin}>Faça o login</Button>
              </p>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default SignUpForm;
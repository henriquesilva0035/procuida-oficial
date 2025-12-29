// src/components/LoginForm.jsx

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
// ✅ ALTERADO: Ícones para as novas abas
import { UserCheck, Briefcase, Eye, EyeOff } from 'lucide-react'; 

const LoginForm = ({ onLogin, logoUrl, onNavigateToSignUp }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // ✅ ALTERADO: O tipo de utilizador agora é 'patient' ou 'professional'
  const [userType, setUserType] = useState('patient');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({ email, password, type: userType });
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="glass-effect border-white/20 shadow-2xl">
          <CardHeader className="text-center">
            {/* ... (código do logo sem alterações) ... */}
            <CardTitle className="text-2xl font-bold text-slate-800">ProCuida</CardTitle>
            <CardDescription className="text-slate-600">
              Sua plataforma de saúde e bem-estar
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* ✅ CORREÇÃO: O <form> foi movido para fora das abas para simplificar */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <Tabs value={userType} onValueChange={setUserType} className="w-full">
                {/* ✅ ALTERADO: Apenas 2 abas */}
                <TabsList className="grid w-full grid-cols-2 mb-6 bg-slate-800/5 p-1 rounded-lg">
                  <TabsTrigger value="patient" className="text-slate-600 data-[state=active]:bg-white data-[state=active]:text-blue-600 flex-1">
                    <UserCheck className="w-4 h-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">Aluno / Paciente</span>
                    <span className="sm:hidden">Aluno</span>
                  </TabsTrigger>
                  <TabsTrigger value="professional" className="text-slate-600 data-[state=active]:bg-white data-[state=active]:text-blue-600 flex-1">
                    <Briefcase className="w-4 h-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">Profissional</span>
                     <span className="sm:hidden">Prof.</span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="space-y-2">
                <Label htmlFor="email-login" className="text-slate-700 font-semibold">Email</Label>
                <Input
                  id="email-login" type="email"
                  placeholder="seu@email.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/50 border-slate-300 text-slate-900 placeholder:text-slate-500 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="space-y-2 relative">
                <Label htmlFor="password-login" className="text-slate-700 font-semibold">Senha</Label>
                <Input
                  id="password-login" type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="bg-white/50 border-slate-300 text-slate-900 placeholder:text-slate-500 focus:ring-blue-500"
                  required
                />
                <Button type="button" variant="ghost" size="sm"
                  className="absolute right-1 top-8 h-7 w-7 text-slate-500 hover:text-slate-800 z-10"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button type="submit" className="w-full bg-blue-600 text-white hover:bg-blue-700 font-semibold">
                  Entrar
                </Button>
              </motion.div>
            </form>
            
            <p className="mt-6 text-center text-sm text-slate-600">
              Não tem uma conta?{' '}
              <Button variant="link" className="p-0 text-blue-600 font-bold hover:underline" onClick={onNavigateToSignUp}>
                Cadastre-se
              </Button>
            </p>

          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default LoginForm;
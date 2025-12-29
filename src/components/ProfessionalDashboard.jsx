// src/components/ProfessionalDashboard.jsx

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, Stethoscope, Dumbbell } from 'lucide-react';

// Por enquanto, vamos importar os painéis antigos completos para dentro das abas
// No futuro, podemos refatorar para reutilizar apenas os componentes internos
import NutritionistDashboard from './NutritionistDashboard';
import PersonalDashboard from './PersonalDashboard';

const ProfessionalDashboardHeader = ({ user, onLogout }) => (
  <header className="bg-white shadow-sm border-b">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center h-16">
        <div className="flex items-center space-x-3">
          <span className="text-xl font-bold text-gray-800">ProCuida Profissional</span>
        </div>
        <div className="flex items-center space-x-3">
          <Avatar className="w-9 h-9 border-2 border-blue-200">
            <AvatarImage src={user.avatar} />
            <AvatarFallback>{user.name?.split(' ').map(n => n[0]).join('')}</AvatarFallback>
          </Avatar>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-800">{user.name}</p>
            <p className="text-xs text-gray-500 capitalize">Profissional</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onLogout}><LogOut className="w-5 h-5" /></Button>
        </div>
      </div>
    </div>
  </header>
);

const ProfessionalDashboard = (props) => {
  const { user } = props;

  // Determina as abas disponíveis e a aba inicial
  const availableRoles = useMemo(() => {
    const roles = [];
    if (user.roles?.includes('nutritionist')) roles.push('nutritionist');
    if (user.roles?.includes('personal_trainer')) roles.push('personal_trainer');
    return roles;
  }, [user.roles]);

  const [activeTab, setActiveTab] = useState(availableRoles[0] || '');

  // Se o profissional não tiver nenhuma função, mostra uma mensagem
  if (availableRoles.length === 0) {
    return <div>Erro: Nenhuma função profissional foi definida para este utilizador.</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <ProfessionalDashboardHeader user={user} onLogout={props.onLogout} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {/* Mostra as abas apenas se houver mais de uma função */}
          {availableRoles.length > 1 && (
            <TabsList className="mb-6">
              {availableRoles.includes('nutritionist') && (
                <TabsTrigger value="nutritionist">
                  <Stethoscope className="w-4 h-4 mr-2" /> Nutrição
                </TabsTrigger>
              )}
              {availableRoles.includes('personal_trainer') && (
                <TabsTrigger value="personal_trainer">
                  <Dumbbell className="w-4 h-4 mr-2" /> Personal Trainer
                </TabsTrigger>
              )}
            </TabsList>
          )}

          {/* Renderiza o conteúdo da aba correspondente */}
          {availableRoles.includes('nutritionist') && (
            <TabsContent value="nutritionist">
              {/* Para simplificar, estamos a renderizar o painel antigo aqui dentro */}
              <NutritionistDashboard {...props} />
            </TabsContent>
          )}

          {availableRoles.includes('personal_trainer') && (
            <TabsContent value="personal_trainer">
               {/* Para simplificar, estamos a renderizar o painel antigo aqui dentro */}
              <PersonalDashboard {...props} />
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  );
};

export default ProfessionalDashboard;
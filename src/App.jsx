// src/App.jsx - VERSÃO FINAL E CORRIGIDA

import React, { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/components/ui/use-toast";

// Hooks
import { useAuth } from "@/hooks/useAuth";
import { useDataFetching } from "@/hooks/useDataFetching";
import { useDataManagement } from "@/hooks/useDataManagement";
import { supabase } from "@/lib/supabaseClient";

// Componentes
import LoginForm from "@/components/LoginForm";
import SignUpForm from "@/components/SignUpForm";
import Dashboard from "@/components/Dashboard";
import ProfessionalDashboard from "@/components/ProfessionalDashboard";
import AdminDashboard from "@/components/AdminDashboard";
import PatientProfile from "@/components/PatientProfile";
import PatientPersonalProfile from "@/components/PatientPersonalProfile";

function App() {
  const { toast } = useToast();
  const [showSignUp, setShowSignUp] = useState(false);
  const [viewingPatient, setViewingPatient] = useState(null);

  const { user, setUser, loading: authLoading, handleLogin, handleLogout } = useAuth(supabase, toast);
  
  const dataFetching = useDataFetching(supabase, toast);
  const { loading: dataLoading, fetchInitialData } = dataFetching;

  const dataManagement = useDataManagement(supabase, toast, user, dataFetching, setUser);

  useEffect(() => {
    if (user) {
      fetchInitialData();
    }
  }, [user, fetchInitialData]);

  const handleBackToDashboard = () => setViewingPatient(null);
  
  if (authLoading || (user && dataLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center">
          <p className="text-lg font-semibold">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        {showSignUp ? (
          <SignUpForm onNavigateToLogin={() => setShowSignUp(false)} findProfessionalByCode={dataManagement.findProfessionalByCode} supabase={supabase} onSignUpSuccess={fetchInitialData} />
        ) : (
          <LoginForm onLogin={handleLogin} onNavigateToSignUp={() => setShowSignUp(true)} />
        )}
        <Toaster />
      </>
    );
  }

  const commonProps = { user, onLogout: handleLogout, ...dataFetching, ...dataManagement };

  switch (user.type) {
    case 'admin':
      return <AdminDashboard {...commonProps} />;
    
    // ✅ NOVO: O tipo 'professional' agora renderiza o painel unificado
    case 'professional':
      // Se o profissional estiver a ver um perfil de paciente, mostramos esse perfil
      if (viewingPatient) {
        // Precisamos de saber se estamos a ver o perfil de nutri ou personal
        // Esta parte pode precisar de mais lógica no futuro, mas por agora funciona
        if (user.roles.includes('nutritionist')) {
            return <PatientProfile patient={viewingPatient} nutritionist={user} onBack={handleBackToDashboard} {...commonProps} />;
        }
        if (user.roles.includes('personal_trainer')) {
            return <PatientPersonalProfile patient={viewingPatient} personal={user} onBack={handleBackToDashboard} {...commonProps} />
        }
      }
      return <ProfessionalDashboard onViewPatientProfile={setViewingPatient} {...commonProps} />;

    case 'patient':
      return <Dashboard {...commonProps} patientDetails={user} />;

    default:
      return <LoginForm onLogin={handleLogin} onNavigateToSignUp={() => setShowSignUp(true)} />;
  }
}

export default App;
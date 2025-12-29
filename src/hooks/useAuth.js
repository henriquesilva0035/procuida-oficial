// src/hooks/useAuth.js

import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

export const useAuth = (supabase, toast) => {
  const [user, setUser] = useLocalStorage('currentUser', null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getInitialSession = async () => {
      // Pega a sessão inicial sem acionar o listener
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: userProfile } = await supabase
          .from('user_accounts')
          .select('*')
          .eq('id', session.user.id)
          .single();
        setUser(userProfile);
      }
      setLoading(false);
    };

    getInitialSession();

    // Listener de autenticação
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      // ALTERAÇÃO PRINCIPAL:
      // Agora verificamos o tipo de evento. Só vamos deslogar o usuário (setUser(null))
      // se o evento for um SIGNED_OUT explícito.
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setLoading(false);
        return;
      }

      // Para todos os outros eventos (como TOKEN_REFRESHED, que ocorre ao voltar para a aba),
      // nós apenas atualizamos os dados do usuário se a sessão existir.
      if (session?.user) {
        const { data: userProfile } = await supabase
          .from('user_accounts')
          .select('*')
          .eq('id', session.user.id)
          .single();
        
        // Compara o usuário antigo com o novo para evitar re-renderizações desnecessárias
        setUser(currentUser => {
          if (JSON.stringify(currentUser) !== JSON.stringify(userProfile)) {
            return userProfile;
          }
          return currentUser;
        });
      }
      
      // Se não for um evento SIGNED_OUT e a sessão for nula (estado temporário), 
      // não fazemos nada, evitando o logout acidental.
      setLoading(false);
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
    // Adicionamos 'setUser' como dependência para garantir que a função use sempre a versão mais recente
  }, [supabase, setUser]);

  // ✅ CORREÇÃO APLICADA AQUI PARA SUPORTAR O NOVO SISTEMA DE 'ROLES'
  const handleLogin = useCallback(async (loginData) => {
    setLoading(true);
    try {
      const { data: sessionData, error: signInError } = await supabase.auth.signInWithPassword({
        email: loginData.email,
        password: loginData.password,
      });

      if (signInError) throw signInError;
      if (!sessionData.session || !sessionData.user) {
        throw new Error("Falha na autenticação. Tente novamente.");
      }

      // ✅ ALTERADO: Buscamos apenas o 'type' que agora é 'patient' ou 'professional'
      const { data: userProfile, error: profileError } = await supabase
        .from('user_accounts')
        .select('type')
        .eq('id', sessionData.user.id)
        .single();

      if (profileError || !userProfile) {
        await supabase.auth.signOut();
        throw new Error("Não foi possível encontrar o perfil do utilizador.");
      }

      let isAuthorized = false;
      const dbUserType = userProfile.type; // 'patient', 'professional', ou 'admin'
      const selectedLoginType = loginData.type; // 'patient' ou 'professional'

      // ✅ ALTERADO: Lógica de verificação simplificada
      if (selectedLoginType === 'patient' && dbUserType === 'patient') {
        isAuthorized = true;
      } else if (selectedLoginType === 'professional' && (dbUserType === 'professional' || dbUserType === 'admin')) {
        isAuthorized = true;
      }

      if (isAuthorized) {
        return;
      } else {
        await supabase.auth.signOut();
        
        const typeNames = {
          patient: 'Aluno / Paciente',
          professional: 'Profissional',
        };

        toast({
            title: "Acesso Negado",
            description: `As suas credenciais são válidas, mas não para o perfil de "${typeNames[selectedLoginType]}".`,
            variant: "destructive",
        });
        setLoading(false);
      }

    } catch (error) {
      console.error("Login error:", error);
      const description = error.message.includes("Invalid login credentials")
        ? "Email ou senha incorretos."
        : error.message;
      toast({ title: "Erro de Login", description, variant: "destructive" });
      setLoading(false);
    }
  }, [supabase, toast]);



  const handleLogout = useCallback(async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Logout error:", error);
      toast({ title: "Erro ao Sair", description: error.message, variant: "destructive" });
    }
    // O listener onAuthStateChange vai colocar o 'user' como nulo e setLoading para false
  }, [supabase, toast]);

  return { user, setUser, loading, handleLogin, handleLogout };
};
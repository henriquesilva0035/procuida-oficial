import { supabase } from './supabaseClient';

// ===================================================================================
// ATENÇÃO: A lógica que estava neste arquivo foi movida para o hook `useDataManagement.js`
// para centralizar todas as operações de dados e garantir que a interface seja sempre
// atualizada corretamente.
// 
// Este arquivo deve ser considerado obsoleto.
// Use as funções retornadas pelo hook `useDataManagement`.
// ===================================================================================

export const checkPatientByCpf = async (cpf) => {
  // LÓGICA MOVIDA PARA useDataManagement.js
  console.warn("A função checkPatientByCpf em patientUtils.js está obsoleta. Use a versão do hook useDataManagement.");
};

export const createFollowUpForm = async (formData) => {
  // LÓGICA MOVIDA PARA useDataManagement.js
  console.warn("A função createFollowUpForm em patientUtils.js está obsoleta. Use a versão do hook useDataManagement.");
};
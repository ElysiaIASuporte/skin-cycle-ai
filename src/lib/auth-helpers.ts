/**
 * Helpers de autenticação para Elysia
 */

import { createClient } from '@/lib/supabase';

export interface UserData {
  email: string;
  full_name: string;
  phone?: string;
  birth_date?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Registrar novo usuário
 */
export async function registerUser(userData: UserData, password: string) {
  const supabase = createClient();

  try {
    // 1. Criar usuário no Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: userData.email,
      password: password,
    });

    if (authError) throw authError;

    // 2. Inserir dados adicionais na tabela users
    if (authData.user) {
      const { error: userError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: userData.email,
          full_name: userData.full_name,
          phone: userData.phone,
          birth_date: userData.birth_date,
          subscription_type: 'free'
        });

      if (userError) throw userError;
    }

    return { success: true, user: authData.user };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Login de usuário
 */
export async function loginUser(credentials: LoginCredentials) {
  const supabase = createClient();

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) throw error;

    return { success: true, user: data.user };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Logout
 */
export async function logoutUser() {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();
  return { success: !error, error: error?.message };
}

/**
 * Obter usuário atual
 */
export async function getCurrentUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return null;

  // Buscar dados completos do usuário
  const { data: userData } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

  return userData;
}

/**
 * Verificar se usuário é Premium
 */
export async function isPremiumUser(userId: string) {
  const supabase = createClient();
  
  const { data } = await supabase
    .from('users')
    .select('subscription_type, subscription_expires_at')
    .eq('id', userId)
    .single();

  if (!data) return false;

  if (data.subscription_type === 'premium') {
    // Verificar se não expirou
    if (data.subscription_expires_at) {
      const expiresAt = new Date(data.subscription_expires_at);
      return expiresAt > new Date();
    }
    return true;
  }

  return false;
}

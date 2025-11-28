import { createClient as createSupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Função para criar cliente Supabase
export function createClient() {
  return createSupabaseClient(supabaseUrl, supabaseAnonKey)
}

// Instância padrão para uso direto
export const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey)

// Tipos do banco de dados
export interface Product {
  id: string
  name: string
  brand: string
  ingredient: string
  usage: 'morning' | 'night' | 'both'
  price?: number
  image_url?: string
  description?: string
  created_at: string
}

export interface UserProfile {
  id: string
  user_id: string
  has_skincare_experience: boolean
  skin_goal?: string
  sensitivity_level?: number
  barrier_health?: string
  active_frequency?: number
  is_premium: boolean
  created_at: string
  updated_at: string
}

export interface UserInventoryItem {
  id: string
  user_id: string
  product_id?: string
  custom_name?: string
  ingredient: string
  usage: 'morning' | 'night' | 'both'
  added_at: string
}

export interface FacialAnalysis {
  id: string
  user_id: string
  image_url?: string
  analysis_result: any
  detected_concerns: string[]
  created_at: string
}

export interface WeeklyCycle {
  id: string
  user_id: string
  cycle_data: any
  conflicts?: any
  created_at: string
}

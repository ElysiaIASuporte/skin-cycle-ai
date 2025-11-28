import { supabase, Product, UserProfile, UserInventoryItem } from './supabase'

// ============================================
// PRODUTOS
// ============================================

export async function getAllProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('brand', { ascending: true })
  
  if (error) throw error
  return data || []
}

export async function searchProducts(query: string): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .or(`name.ilike.%${query}%,brand.ilike.%${query}%`)
    .limit(10)
  
  if (error) throw error
  return data || []
}

// ============================================
// PERFIL DO USUÁRIO
// ============================================

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .single()
  
  if (error && error.code !== 'PGRST116') throw error
  return data
}

export async function createUserProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
  const { data, error } = await supabase
    .from('user_profiles')
    .insert(profile)
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function updateUserProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
  const { data, error } = await supabase
    .from('user_profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .select()
    .single()
  
  if (error) throw error
  return data
}

// ============================================
// INVENTÁRIO DO USUÁRIO
// ============================================

export async function getUserInventory(userId: string): Promise<UserInventoryItem[]> {
  const { data, error } = await supabase
    .from('user_inventory')
    .select('*')
    .eq('user_id', userId)
    .order('added_at', { ascending: false })
  
  if (error) throw error
  return data || []
}

export async function addToInventory(item: Partial<UserInventoryItem>): Promise<UserInventoryItem> {
  const { data, error } = await supabase
    .from('user_inventory')
    .insert(item)
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function removeFromInventory(itemId: string): Promise<void> {
  const { error } = await supabase
    .from('user_inventory')
    .delete()
    .eq('id', itemId)
  
  if (error) throw error
}

// ============================================
// ANÁLISE FACIAL
// ============================================

export async function saveFacialAnalysis(analysis: Partial<any>): Promise<any> {
  const { data, error } = await supabase
    .from('facial_analyses')
    .insert(analysis)
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function uploadFacialImage(userId: string, file: File): Promise<string> {
  const fileExt = file.name.split('.').pop()
  const fileName = `${userId}/${Date.now()}.${fileExt}`
  
  const { error: uploadError } = await supabase.storage
    .from('facial-scans')
    .upload(fileName, file)
  
  if (uploadError) throw uploadError
  
  const { data } = supabase.storage
    .from('facial-scans')
    .getPublicUrl(fileName)
  
  return data.publicUrl
}

// ============================================
// CICLO SEMANAL
// ============================================

export async function saveWeeklyCycle(cycle: Partial<any>): Promise<any> {
  const { data, error } = await supabase
    .from('weekly_cycles')
    .insert(cycle)
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function getLatestWeeklyCycle(userId: string): Promise<any | null> {
  const { data, error } = await supabase
    .from('weekly_cycles')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()
  
  if (error && error.code !== 'PGRST116') throw error
  return data
}

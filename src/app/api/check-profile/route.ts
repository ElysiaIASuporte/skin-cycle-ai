import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json(
        { 
          error: 'Email é obrigatório',
          exists: false,
          profile: null
        },
        { status: 200 } // Retornar 200 para não quebrar o fluxo
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    // Se variáveis não estão configuradas, retornar resposta válida
    if (!supabaseUrl || !supabaseServiceKey) {
      console.log('⚠️ Variáveis de ambiente do Supabase não configuradas')
      return NextResponse.json(
        { 
          error: 'Configuração do Supabase não encontrada',
          exists: false,
          profile: null,
          fallback: true
        },
        { status: 200 }
      )
    }

    // Criar cliente Supabase com timeout
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      },
      global: {
        fetch: (url, options = {}) => {
          return fetch(url, {
            ...options,
            signal: AbortSignal.timeout(5000) // 5 segundos de timeout
          })
        }
      }
    })

    // Buscar perfil no Supabase com timeout
    const { data: skinProfile, error: skinError } = await supabase
      .from('skin_profiles')
      .select('*')
      .eq('email', email)
      .single()

    // Se erro (exceto "não encontrado"), retornar resposta válida
    if (skinError && skinError.code !== 'PGRST116') {
      console.error('⚠️ Erro ao buscar perfil no Supabase:', skinError.message)
      return NextResponse.json(
        { 
          error: 'Erro ao buscar perfil',
          exists: false,
          profile: null,
          fallback: true
        },
        { status: 200 }
      )
    }

    // Se encontrou perfil, retornar dados
    if (skinProfile) {
      console.log('✅ Perfil encontrado em skin_profiles - Premium:', skinProfile.is_premium)
      return NextResponse.json({
        exists: true,
        profile: {
          email: skinProfile.email,
          full_name: skinProfile.name,
          skin_type: skinProfile.skin_type,
          main_goal: skinProfile.concerns?.[0] || 'Hidratação',
          skincare_experience: 'Intermediário',
          age: 25,
          gender: 'Outro',
          is_premium: skinProfile.is_premium || false,
          premium_activated_at: skinProfile.premium_activated_at,
          skin_analysis_data: {
            name: skinProfile.name,
            email: skinProfile.email,
            skin_type: skinProfile.skin_type,
            main_goal: skinProfile.concerns?.[0] || 'Hidratação',
            has_acne: skinProfile.concerns?.includes('Acne') || false,
            has_dark_spots: skinProfile.concerns?.includes('Manchas') || false,
            has_wrinkles: skinProfile.concerns?.includes('Rugas') || false,
            has_oiliness: skinProfile.skin_type === 'Oleosa',
            has_large_pores: skinProfile.skin_type === 'Oleosa',
            has_pimples: skinProfile.concerns?.includes('Acne') || false,
            skin_sensitivity: 3,
            sun_exposure: 'Média',
            sleep_quality: 3,
            stress_level: 3
          }
        }
      })
    }

    // Perfil não encontrado
    return NextResponse.json({
      exists: false,
      profile: null
    })

  } catch (error) {
    // Capturar QUALQUER erro e retornar resposta válida
    console.error('❌ Erro crítico na API check-profile:', error)
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        exists: false,
        profile: null,
        fallback: true
      },
      { status: 200 } // SEMPRE retornar 200 para não quebrar o fluxo
    )
  }
}

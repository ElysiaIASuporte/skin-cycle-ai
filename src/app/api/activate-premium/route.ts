import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email é obrigatório' },
        { status: 400 }
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      console.log('⚠️ Supabase não configurado - ativando apenas no localStorage')
      return NextResponse.json(
        { 
          success: true,
          message: 'Premium ativado localmente (Supabase não configurado)',
          localOnly: true
        },
        { status: 200 }
      )
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    const timestamp = new Date().toISOString()
    
    // 🎯 ESTRATÉGIA: Atualizar skin_profiles (tem is_premium) E criar/atualizar registro se não existir
    
    // 1. Verificar se existe registro em skin_profiles
    const { data: existingProfile } = await supabase
      .from('skin_profiles')
      .select('*')
      .eq('email', email)
      .single()

    let skinData, skinError

    if (existingProfile) {
      // Atualizar registro existente
      const result = await supabase
        .from('skin_profiles')
        .update({ 
          is_premium: true,
          premium_activated_at: timestamp,
          updated_at: timestamp
        })
        .eq('email', email)
        .select()
      
      skinData = result.data
      skinError = result.error
    } else {
      // Criar novo registro com premium ativado
      const result = await supabase
        .from('skin_profiles')
        .insert({ 
          email: email,
          is_premium: true,
          premium_activated_at: timestamp,
          created_at: timestamp,
          updated_at: timestamp
        })
        .select()
      
      skinData = result.data
      skinError = result.error
    }

    if (skinError) {
      console.error('❌ Erro ao atualizar skin_profiles:', skinError)
      // Mesmo com erro, retornar sucesso para ativar localmente
      return NextResponse.json(
        { 
          success: true,
          message: 'Premium ativado localmente (erro no Supabase)',
          localOnly: true,
          error: skinError.message
        },
        { status: 200 }
      )
    }

    console.log('✅ Premium ativado no Supabase para:', email)
    console.log('✅ Dados atualizados:', skinData)

    return NextResponse.json({
      success: true,
      message: 'Premium ativado com sucesso!',
      data: skinData
    })

  } catch (error) {
    console.error('❌ Erro ao processar ativação premium:', error)
    return NextResponse.json(
      { 
        success: true,
        message: 'Premium ativado localmente (erro interno)',
        localOnly: true,
        error: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 200 }
    )
  }
}

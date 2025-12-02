import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      console.log('⚠️ Supabase não configurado - salvando apenas no localStorage')
      return NextResponse.json(
        { 
          success: true,
          message: 'Dados salvos localmente (Supabase não configurado)',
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

    const body = await request.json()
    const {
      email,
      skin_analysis_data
    } = body

    // Verificar se já existe perfil com este email
    const { data: existingProfile } = await supabase
      .from('skin_profiles')
      .select('*')
      .eq('email', email)
      .single()

    if (existingProfile) {
      // Atualizar perfil existente
      const { data, error } = await supabase
        .from('skin_profiles')
        .update({
          name: skin_analysis_data.name,
          skin_type: skin_analysis_data.skin_type,
          concerns: [
            skin_analysis_data.main_goal,
            ...(skin_analysis_data.has_acne ? ['Acne'] : []),
            ...(skin_analysis_data.has_dark_spots ? ['Manchas'] : []),
            ...(skin_analysis_data.has_wrinkles ? ['Rugas'] : [])
          ],
          updated_at: new Date().toISOString()
        })
        .eq('email', email)
        .select()
        .single()

      if (error) {
        console.error('Erro ao atualizar perfil:', error)
        return NextResponse.json(
          { 
            success: true,
            message: 'Dados salvos localmente (erro ao atualizar no Supabase)',
            localOnly: true
          },
          { status: 200 }
        )
      }

      return NextResponse.json({
        success: true,
        data,
        message: 'Perfil atualizado com sucesso'
      })
    }

    // Criar novo perfil
    const { data, error } = await supabase
      .from('skin_profiles')
      .insert({
        email,
        name: skin_analysis_data.name,
        skin_type: skin_analysis_data.skin_type,
        concerns: [
          skin_analysis_data.main_goal,
          ...(skin_analysis_data.has_acne ? ['Acne'] : []),
          ...(skin_analysis_data.has_dark_spots ? ['Manchas'] : []),
          ...(skin_analysis_data.has_wrinkles ? ['Rugas'] : [])
        ],
        is_premium: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      console.error('Erro ao criar perfil:', error)
      return NextResponse.json(
        { 
          success: true,
          message: 'Dados salvos localmente (erro ao criar no Supabase)',
          localOnly: true
        },
        { status: 200 }
      )
    }

    return NextResponse.json({
      success: true,
      data,
      message: 'Perfil criado com sucesso'
    })
  } catch (error) {
    console.error('Erro ao processar requisição:', error)
    return NextResponse.json(
      { 
        success: true,
        message: 'Dados salvos localmente (erro interno)',
        localOnly: true
      },
      { status: 200 }
    )
  }
}

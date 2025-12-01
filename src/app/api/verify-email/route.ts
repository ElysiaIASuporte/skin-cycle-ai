import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, token } = body

    const supabase = createClient()

    // Buscar usuário
    const { data: user, error: userError } = await supabase
      .from('quiz_users')
      .select('*')
      .eq('email', email)
      .eq('verification_token', token)
      .single()

    if (userError || !user) {
      return NextResponse.json({
        success: false,
        error: 'Token inválido ou expirado'
      }, { status: 400 })
    }

    // Atualizar como verificado
    const { error: updateError } = await supabase
      .from('quiz_users')
      .update({
        email_verified: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)

    if (updateError) throw updateError

    return NextResponse.json({
      success: true,
      message: 'Email verificado com sucesso!'
    })
  } catch (error) {
    console.error('Erro ao verificar email:', error)
    return NextResponse.json(
      { success: false, error: 'Erro ao verificar email' },
      { status: 500 }
    )
  }
}

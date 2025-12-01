import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email } = body

    const supabase = createClient()

    // Buscar usuário pelo email
    const { data: user, error: userError } = await supabase
      .from('quiz_users')
      .select('*')
      .eq('email', email)
      .single()

    if (userError || !user) {
      return NextResponse.json({
        success: false,
        exists: false
      })
    }

    // Buscar dados do quiz
    const { data: quizData, error: quizError } = await supabase
      .from('quiz_data')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (quizError || !quizData) {
      return NextResponse.json({
        success: false,
        exists: false
      })
    }

    // Retornar dados completos
    return NextResponse.json({
      success: true,
      exists: true,
      emailVerified: user.email_verified,
      userData: {
        name: user.name,
        age: user.age,
        email: user.email,
        gender: user.gender,
        ...quizData
      }
    })
  } catch (error) {
    console.error('Erro ao verificar email:', error)
    return NextResponse.json(
      { success: false, error: 'Erro ao verificar email' },
      { status: 500 }
    )
  }
}

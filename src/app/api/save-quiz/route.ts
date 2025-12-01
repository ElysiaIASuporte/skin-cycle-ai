import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name, age, gender, quizData } = body

    const supabase = createClient()

    // Verificar se usuário já existe
    const { data: existingUser } = await supabase
      .from('quiz_users')
      .select('*')
      .eq('email', email)
      .single()

    let userId: string
    let needsVerification = false

    if (existingUser) {
      // Usuário já existe
      userId = existingUser.id

      // Se email já verificado, apenas atualizar dados do quiz
      if (existingUser.email_verified) {
        const { error: quizError } = await supabase
          .from('quiz_data')
          .upsert({
            user_id: userId,
            ...quizData,
            updated_at: new Date().toISOString()
          })

        if (quizError) throw quizError

        return NextResponse.json({
          success: true,
          userId,
          needsVerification: false,
          message: 'Dados atualizados com sucesso!'
        })
      } else {
        // Email não verificado - enviar novo email
        needsVerification = true
      }
    } else {
      // Criar novo usuário
      const verificationToken = generateToken()
      
      const { data: newUser, error: userError } = await supabase
        .from('quiz_users')
        .insert({
          email,
          name,
          age,
          gender,
          email_verified: false,
          verification_token: verificationToken,
          verification_sent_at: new Date().toISOString()
        })
        .select()
        .single()

      if (userError) throw userError
      userId = newUser.id
      needsVerification = true

      // Enviar email de verificação
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/send-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          name,
          token: verificationToken
        })
      })
    }

    // Salvar dados do quiz
    const { error: quizError } = await supabase
      .from('quiz_data')
      .upsert({
        user_id: userId,
        ...quizData,
        updated_at: new Date().toISOString()
      })

    if (quizError) throw quizError

    return NextResponse.json({
      success: true,
      userId,
      needsVerification,
      message: needsVerification 
        ? 'Verifique seu email para continuar' 
        : 'Dados salvos com sucesso!'
    })
  } catch (error) {
    console.error('Erro ao salvar quiz:', error)
    return NextResponse.json(
      { success: false, error: 'Erro ao salvar dados' },
      { status: 500 }
    )
  }
}

function generateToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

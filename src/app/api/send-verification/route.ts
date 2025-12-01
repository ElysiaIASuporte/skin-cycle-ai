import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name, token } = body

    // Aqui você pode integrar com serviço de email (SendGrid, Resend, etc)
    // Por enquanto, vamos apenas retornar sucesso
    
    const verificationLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/verify?email=${encodeURIComponent(email)}&token=${token}`

    // TODO: Integrar com serviço de email
    console.log('Email de verificação:', {
      to: email,
      subject: '✨ Confirme seu email - Elysia',
      verificationLink
    })

    return NextResponse.json({
      success: true,
      message: 'Email de verificação enviado'
    })
  } catch (error) {
    console.error('Erro ao enviar email:', error)
    return NextResponse.json(
      { success: false, error: 'Erro ao enviar email' },
      { status: 500 }
    )
  }
}

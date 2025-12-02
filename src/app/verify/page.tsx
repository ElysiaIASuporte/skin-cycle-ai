'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'

function VerifyEmailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const email = searchParams.get('email')
    const token = searchParams.get('token')

    if (!email || !token) {
      setStatus('error')
      setMessage('Link de verificação inválido')
      return
    }

    verifyEmail(email, token)
  }, [searchParams])

  const verifyEmail = async (email: string, token: string) => {
    try {
      const response = await fetch('/api/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token })
      })

      const data = await response.json()

      if (data.success) {
        setStatus('success')
        setMessage('Email verificado com sucesso!')
        
        // Salvar email no localStorage
        localStorage.setItem('user_email', email)
        
        // Redirecionar para /quiz após 2 segundos
        setTimeout(() => {
          router.push('/quiz')
        }, 2000)
      } else {
        setStatus('error')
        setMessage(data.error || 'Erro ao verificar email')
      }
    } catch (error) {
      setStatus('error')
      setMessage('Erro ao verificar email')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center space-y-6">
        {status === 'loading' && (
          <>
            <Loader2 className="w-16 h-16 text-purple-500 animate-spin mx-auto" />
            <h1 className="text-2xl font-bold text-stone-800">Verificando email...</h1>
            <p className="text-stone-600">Aguarde um momento</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-stone-800">Email Verificado!</h1>
            <p className="text-stone-600">{message}</p>
            <p className="text-sm text-stone-500">Redirecionando para o quiz...</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-stone-800">Erro na Verificação</h1>
            <p className="text-stone-600">{message}</p>
            <button
              onClick={() => router.push('/quiz')}
              className="w-full bg-black text-white py-3 rounded-xl hover:bg-stone-800 transition-all font-bold"
            >
              Voltar para o Quiz
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center space-y-6">
          <Loader2 className="w-16 h-16 text-purple-500 animate-spin mx-auto" />
          <h1 className="text-2xl font-bold text-stone-800">Carregando...</h1>
        </div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  )
}

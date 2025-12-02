'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Crown, Loader2, CheckCircle, Sparkles } from 'lucide-react'

export default function PremiumSuccessPage() {
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Ativando seu plano Premium...')

  useEffect(() => {
    activatePremium()
  }, [])

  const activatePremium = async () => {
    try {
      // Obter email do usuário
      const userEmail = localStorage.getItem('user_email')
      
      if (!userEmail) {
        console.error('❌ Email não encontrado no localStorage')
        setStatus('error')
        setMessage('Erro: Usuário não identificado. Por favor, faça login novamente.')
        
        // Redirecionar para quiz após 3 segundos
        setTimeout(() => {
          router.push('/quiz')
        }, 3000)
        return
      }

      console.log('✅ Email encontrado:', userEmail)
      console.log('🔄 Ativando premium para:', userEmail)

      // Chamar API para ativar premium
      const response = await fetch('/api/activate-premium', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: userEmail })
      })

      const result = await response.json()

      console.log('📊 Resposta da API:', result)

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao ativar premium')
      }

      // Sucesso!
      setStatus('success')
      setMessage('Premium ativado com sucesso! 🎉')
      
      console.log('✅ Premium ativado com sucesso!')

      // Redirecionar para /app após 2 segundos
      setTimeout(() => {
        router.push('/app')
      }, 2000)

    } catch (error) {
      console.error('❌ Erro ao ativar premium:', error)
      setStatus('error')
      setMessage('Erro ao ativar premium. Redirecionando...')
      
      // Mesmo com erro, redirecionar para /app
      setTimeout(() => {
        router.push('/app')
      }, 3000)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 space-y-6 text-center">
        {status === 'loading' && (
          <>
            <Loader2 className="w-16 h-16 text-purple-500 animate-spin mx-auto" />
            <h2 className="text-2xl font-bold text-stone-800">{message}</h2>
            <p className="text-stone-600">Aguarde um momento...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="relative">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <Crown className="w-8 h-8 text-yellow-500 absolute top-0 right-1/2 translate-x-1/2 -translate-y-2" />
            </div>
            <h2 className="text-2xl font-bold text-stone-800">{message}</h2>
            <p className="text-stone-600">Redirecionando para seu plano personalizado...</p>
            <div className="flex items-center justify-center gap-2 text-purple-600">
              <Sparkles className="w-5 h-5" />
              <span className="font-semibold">Bem-vindo ao Premium!</span>
              <Sparkles className="w-5 h-5" />
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <span className="text-3xl">⚠️</span>
            </div>
            <h2 className="text-2xl font-bold text-stone-800">Ops!</h2>
            <p className="text-stone-600">{message}</p>
          </>
        )}
      </div>
    </div>
  )
}

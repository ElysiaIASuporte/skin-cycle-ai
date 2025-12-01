'use client'

import { useRouter } from 'next/navigation'
import { Sparkles, ChevronRight, Star } from 'lucide-react'

export default function HomePage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white">
      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* HERO */}
        <div className="min-h-[80vh] flex flex-col items-center justify-center text-center space-y-8 animate-fade-in">
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Sparkles className="w-12 h-12 text-purple-500" />
              <h1 className="text-5xl sm:text-7xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Elysia
              </h1>
            </div>
            <p className="text-xl sm:text-2xl text-stone-700 max-w-2xl font-semibold">
              Transforme sua Pele com Inteligência Artificial
            </p>
            <p className="text-stone-600 max-w-xl mx-auto">
              Análise personalizada por IA para criar o plano perfeito de skincare adaptado às suas necessidades únicas.
            </p>
          </div>

          {/* Prova Social */}
          <div className="bg-white rounded-2xl p-6 shadow-xl max-w-md w-full space-y-4">
            <div className="flex items-center justify-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-6 h-6 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            
            <div className="flex items-center justify-center gap-2">
              <div className="flex -space-x-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 border-2 border-white"></div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 border-2 border-white"></div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-orange-400 border-2 border-white"></div>
              </div>
              <p className="text-sm text-stone-600 font-medium">
                +2.500 usuários já transformaram sua pele
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-green-600 bg-green-50 rounded-lg p-3">
              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="font-semibold">Você está pronto para transformar sua vida!</p>
            </div>
          </div>
          
          <button
            onClick={() => router.push('/quiz')}
            className="group bg-black text-white px-10 py-4 rounded-xl text-lg font-bold hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2"
          >
            Continuar
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <p className="text-xs text-stone-500 max-w-md">
            Análise 100% personalizada • Resultados em 2 minutos • Baseado em ciência
          </p>
        </div>

      </main>

      <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
      `}</style>
    </div>
  )
}

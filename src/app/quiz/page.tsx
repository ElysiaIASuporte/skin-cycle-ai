'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { getCurrentUser } from '@/lib/auth-helpers'
import { 
  Target, 
  Sparkle, 
  Droplet, 
  Sun, 
  Heart,
  ChevronRight,
  ChevronLeft,
  Flame,
  ShieldCheck,
  AlertCircle,
  AlertTriangle
} from 'lucide-react'

type SkinType = 'Oleosa' | 'Seca' | 'Mista'
type MainGoal = 'Controle de Acne' | 'Prevenção Antienvelhecimento' | 'Clareamento de Manchas' | 'Hidratação' | 'Sensibilidade'
type SkincareExperience = 'Iniciante' | 'Intermediário' | 'Avançado'

interface QuizData {
  skin_type: SkinType | null
  main_goal: MainGoal | null
  skincare_experience: SkincareExperience | null
}

export default function QuizPage() {
  const router = useRouter()
  const supabase = createClient()
  
  const [currentStep, setCurrentStep] = useState(0)
  const [quizData, setQuizData] = useState<QuizData>({
    skin_type: null,
    main_goal: null,
    skincare_experience: null
  })
  const [userId, setUserId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const user = await getCurrentUser()
    if (!user) {
      router.push('/')
      return
    }
    setUserId(user.id)
  }

  const handleSubmit = async () => {
    if (!userId || !quizData.skin_type || !quizData.main_goal || !quizData.skincare_experience) {
      return
    }

    setIsSubmitting(true)

    try {
      // Salvar perfil do usuário
      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          id: userId,
          skin_type: quizData.skin_type,
          main_goal: quizData.main_goal,
          skincare_experience: quizData.skincare_experience,
          quiz_completed: true,
          is_premium: false
        })

      if (error) throw error

      // Redirecionar para /app
      router.push('/app')
    } catch (error) {
      console.error('Erro ao salvar quiz:', error)
      alert('Erro ao salvar suas respostas. Tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const questions = [
    {
      title: 'Como é a sua pele (Oleosidade/Brilho)?',
      description: 'Isso influencia a recomendação de textura do produto: gel vs. creme',
      component: (
        <div className="grid grid-cols-1 gap-3">
          {[
            { type: 'Oleosa' as SkinType, description: 'Brilho excessivo, poros dilatados' },
            { type: 'Seca' as SkinType, description: 'Sensação de repuxamento, descamação' },
            { type: 'Mista' as SkinType, description: 'Zona T oleosa, bochechas secas' }
          ].map(({ type, description }) => (
            <button
              key={type}
              onClick={() => {
                setQuizData({ ...quizData, skin_type: type })
                setCurrentStep(1)
              }}
              className={`p-5 rounded-xl border-3 transition-all text-left ${
                quizData.skin_type === type
                  ? 'border-teal-500 bg-teal-50 shadow-lg'
                  : 'border-stone-200 hover:border-teal-400 hover:bg-teal-50'
              }`}
            >
              <div className="font-semibold text-stone-800 mb-1">{type}</div>
              <div className="text-sm text-stone-600">{description}</div>
            </button>
          ))}
        </div>
      )
    },
    {
      title: 'Qual o seu maior objetivo no skincare?',
      description: 'Define a prioridade de ativos no seu plano personalizado',
      component: (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { goal: 'Controle de Acne' as MainGoal, icon: Target, color: 'rose' },
            { goal: 'Prevenção Antienvelhecimento' as MainGoal, icon: Sparkle, color: 'purple' },
            { goal: 'Clareamento de Manchas' as MainGoal, icon: Sun, color: 'amber' },
            { goal: 'Hidratação' as MainGoal, icon: Droplet, color: 'blue' },
            { goal: 'Sensibilidade' as MainGoal, icon: Heart, color: 'pink' }
          ].map(({ goal, icon: Icon, color }) => (
            <button
              key={goal}
              onClick={() => {
                setQuizData({ ...quizData, main_goal: goal })
                setCurrentStep(2)
              }}
              className={`p-5 rounded-xl border-3 transition-all ${
                quizData.main_goal === goal
                  ? `border-${color}-500 bg-${color}-50 shadow-lg`
                  : 'border-stone-200 hover:border-teal-400 hover:bg-teal-50'
              }`}
            >
              <div className="flex flex-col items-center gap-3">
                <div className={`p-3 rounded-full ${
                  quizData.main_goal === goal ? `bg-${color}-500` : 'bg-stone-200'
                } transition-all`}>
                  <Icon className={`w-6 h-6 ${
                    quizData.main_goal === goal ? 'text-white' : 'text-stone-600'
                  }`} />
                </div>
                <span className="font-semibold text-stone-800 text-center">{goal}</span>
              </div>
            </button>
          ))}
        </div>
      )
    },
    {
      title: 'Já usa ativos fortes (Retinol, Ácidos) regularmente?',
      description: 'Define a frequência inicial de Retinol/AHA/BHA no seu ciclo',
      component: (
        <div className="space-y-3">
          {[
            { 
              exp: 'Iniciante' as SkincareExperience, 
              label: 'Nunca usei', 
              icon: Flame, 
              color: 'emerald',
              description: 'Vamos começar devagar com produtos suaves'
            },
            { 
              exp: 'Intermediário' as SkincareExperience, 
              label: 'Uso às vezes', 
              icon: AlertCircle, 
              color: 'amber',
              description: 'Já tem alguma experiência, vamos otimizar'
            },
            { 
              exp: 'Avançado' as SkincareExperience, 
              label: 'Uso há mais de 6 meses', 
              icon: ShieldCheck, 
              color: 'teal',
              description: 'Pele adaptada, podemos intensificar'
            }
          ].map(({ exp, label, icon: Icon, color, description }) => (
            <button
              key={exp}
              onClick={() => {
                setQuizData({ ...quizData, skincare_experience: exp })
                setTimeout(handleSubmit, 300)
              }}
              className={`w-full flex items-center gap-4 p-5 rounded-xl border-3 transition-all ${
                quizData.skincare_experience === exp
                  ? `border-${color}-500 bg-${color}-50 shadow-lg`
                  : 'border-stone-200 hover:border-teal-400 hover:bg-teal-50'
              }`}
            >
              <div className={`p-2 rounded-lg ${
                quizData.skincare_experience === exp ? `bg-${color}-500` : 'bg-stone-200'
              }`}>
                <Icon className={`w-5 h-5 ${
                  quizData.skincare_experience === exp ? 'text-white' : 'text-stone-600'
                }`} />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-stone-800">{label}</div>
                <div className="text-sm text-stone-600">{description}</div>
              </div>
            </button>
          ))}
        </div>
      )
    }
  ]

  if (!userId) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-stone-600">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="space-y-6 animate-fade-in">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-stone-600">
              <span>Pergunta {currentStep + 1} de {questions.length}</span>
              <span>{Math.round(((currentStep + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-teal-500 to-teal-600 transition-all duration-500"
                style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-2xl p-8 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-stone-800">
                {questions[currentStep].title}
              </h2>
              <p className="text-stone-600 text-sm">
                {questions[currentStep].description}
              </p>
            </div>
            
            {questions[currentStep].component}
          </div>

          {/* Navigation */}
          {currentStep > 0 && !isSubmitting && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="flex items-center gap-2 text-stone-600 hover:text-stone-800 transition-all"
            >
              <ChevronLeft className="w-4 h-4" /> Voltar
            </button>
          )}

          {/* Loading State */}
          {isSubmitting && (
            <div className="bg-white rounded-2xl p-8 text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="text-stone-600">Salvando seu perfil...</p>
            </div>
          )}
        </div>
      </main>

      <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}

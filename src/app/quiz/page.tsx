'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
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
  Circle,
  CheckCircle2,
  User,
  Mail,
  Calendar,
  Star,
  Loader2
} from 'lucide-react'

type SkinType = 'Oleosa' | 'Seca' | 'Mista' | 'Normal'
type MainGoal = 'Controle de Acne' | 'Prevenção Antienvelhecimento' | 'Clareamento de Manchas' | 'Hidratação' | 'Sensibilidade'
type SkincareExperience = 'Iniciante' | 'Intermediário' | 'Avançado'
type Gender = 'Masculino' | 'Feminino' | 'Outro'

interface QuizData {
  // Dados pessoais
  name: string
  age: number | null
  email: string
  gender: Gender | null
  
  // Análise de pele
  skin_type: SkinType | null
  main_goal: MainGoal | null
  skincare_experience: SkincareExperience | null
  has_oiliness: boolean
  has_large_pores: boolean
  has_pimples: boolean
  has_acne: boolean
  skin_sensitivity: number
  
  // Perguntas adicionais adaptativas
  has_dark_spots: boolean
  has_wrinkles: boolean
  sun_exposure: 'Baixa' | 'Média' | 'Alta' | null
  sleep_quality: number
  stress_level: number
}

export default function QuizPage() {
  const router = useRouter()
  
  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [checkingExistingData, setCheckingExistingData] = useState(true)
  const [quizData, setQuizData] = useState<QuizData>({
    name: '',
    age: null,
    email: '',
    gender: null,
    skin_type: null,
    main_goal: null,
    skincare_experience: null,
    has_oiliness: false,
    has_large_pores: false,
    has_pimples: false,
    has_acne: false,
    skin_sensitivity: 3,
    has_dark_spots: false,
    has_wrinkles: false,
    sun_exposure: null,
    sleep_quality: 3,
    stress_level: 3
  })

  useEffect(() => {
    checkExistingProfile()
  }, [])

  const checkExistingProfile = async () => {
    try {
      const userEmail = localStorage.getItem('user_email')
      
      if (userEmail) {
        try {
          // Tentar verificar se já existe perfil salvo no Supabase
          const response = await fetch(`/api/check-profile?email=${encodeURIComponent(userEmail)}`)
          const result = await response.json()
          
          if (result.exists && result.profile) {
            // Usuário já tem dados salvos - redirecionar para /app
            console.log('✅ Perfil existente encontrado, redirecionando para /app')
            router.push('/app')
            return
          }
        } catch (apiError) {
          console.log('⚠️ API não disponível, continuando com quiz')
        }
      }
      
      // Não tem dados salvos - pode fazer o quiz
      setCheckingExistingData(false)
    } catch (error) {
      console.error('Erro ao verificar perfil existente:', error)
      setCheckingExistingData(false)
    }
  }

  const handleSubmit = async () => {
    // Prevenir duplo clique
    if (isSubmitting) return
    
    if (!quizData.name || !quizData.email || !quizData.skin_type || !quizData.main_goal || !quizData.skincare_experience) {
      alert('Por favor, complete todas as informações obrigatórias')
      return
    }

    setIsSubmitting(true)

    try {
      // Gerar um UUID único para o usuário
      const userId = crypto.randomUUID()

      // Preparar dados para enviar à API
      const profileData = {
        email: quizData.email,
        skin_analysis_data: {
          // Dados pessoais
          name: quizData.name,
          age: quizData.age,
          email: quizData.email,
          gender: quizData.gender,
          
          // Análise de pele
          skin_type: quizData.skin_type,
          main_goal: quizData.main_goal,
          skincare_experience: quizData.skincare_experience,
          has_oiliness: quizData.has_oiliness,
          has_large_pores: quizData.has_large_pores,
          has_pimples: quizData.has_pimples,
          has_acne: quizData.has_acne,
          skin_sensitivity: quizData.skin_sensitivity,
          
          // Perguntas adicionais
          has_dark_spots: quizData.has_dark_spots,
          has_wrinkles: quizData.has_wrinkles,
          sun_exposure: quizData.sun_exposure,
          sleep_quality: quizData.sleep_quality,
          stress_level: quizData.stress_level,
          
          // Timestamp
          completed_at: new Date().toISOString()
        }
      }

      // Salvar no localStorage PRIMEIRO (garantir persistência)
      localStorage.setItem('skincare_quiz', JSON.stringify(quizData))
      localStorage.setItem('user_email', quizData.email)
      localStorage.setItem('user_id', userId)
      localStorage.setItem('quiz_completed', 'true')

      try {
        // Tentar chamar API Route que usa Service Role (bypassa RLS)
        const response = await fetch('/api/save-profile', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(profileData)
        })

        const result = await response.json()

        if (response.ok) {
          console.log('✅ Dados salvos com sucesso!', result)
        } else {
          console.log('⚠️ API retornou erro, mas dados estão no localStorage')
        }
      } catch (apiError) {
        console.log('⚠️ Erro na API, mas dados estão salvos no localStorage')
      }

      // Redirecionar para /app (dados já estão no localStorage)
      router.push('/app')
    } catch (error) {
      console.error('Erro ao processar dados:', error)
      // Mesmo com erro, garantir que dados estão no localStorage
      const fallbackUserId = crypto.randomUUID()
      localStorage.setItem('skincare_quiz', JSON.stringify(quizData))
      localStorage.setItem('user_email', quizData.email)
      localStorage.setItem('user_id', fallbackUserId)
      localStorage.setItem('quiz_completed', 'true')
      router.push('/app')
    } finally {
      setIsSubmitting(false)
    }
  }

  const questions = [
    // Pergunta 0: Dados Pessoais
    {
      title: 'Vamos começar! Conte-nos sobre você',
      description: 'Essas informações nos ajudam a personalizar ainda mais suas recomendações',
      component: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Nome Completo *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type="text"
                value={quizData.name}
                onChange={(e) => setQuizData({ ...quizData, name: e.target.value })}
                placeholder="Seu nome"
                className="w-full pl-11 pr-4 py-3 border-2 border-stone-200 rounded-xl focus:border-purple-500 focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Idade *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                <input
                  type="number"
                  value={quizData.age || ''}
                  onChange={(e) => setQuizData({ ...quizData, age: parseInt(e.target.value) || null })}
                  placeholder="25"
                  min="13"
                  max="100"
                  className="w-full pl-11 pr-4 py-3 border-2 border-stone-200 rounded-xl focus:border-purple-500 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Sexo *</label>
              <select
                value={quizData.gender || ''}
                onChange={(e) => setQuizData({ ...quizData, gender: e.target.value as Gender })}
                className="w-full px-4 py-3 border-2 border-stone-200 rounded-xl focus:border-purple-500 focus:outline-none transition-all appearance-none bg-white"
              >
                <option value="">Selecione</option>
                <option value="Masculino">Masculino</option>
                <option value="Feminino">Feminino</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">E-mail *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type="email"
                value={quizData.email}
                onChange={(e) => setQuizData({ ...quizData, email: e.target.value })}
                placeholder="seu@email.com"
                className="w-full pl-11 pr-4 py-3 border-2 border-stone-200 rounded-xl focus:border-purple-500 focus:outline-none transition-all"
              />
            </div>
          </div>

          <button
            onClick={() => {
              if (!quizData.name || !quizData.age || !quizData.email || !quizData.gender) {
                alert('Por favor, preencha todos os campos obrigatórios')
                return
              }
              setCurrentStep(1)
            }}
            className="w-full mt-6 bg-black text-white py-3 rounded-xl hover:bg-stone-800 transition-all font-bold"
          >
            Continuar
          </button>
        </div>
      )
    },
    
    // Pergunta 1: Características da Pele
    {
      title: 'Vamos conhecer sua pele! Como ela se comporta?',
      description: 'Selecione todas as características que você percebe na sua pele',
      component: (
        <div className="space-y-3">
          {[
            { key: 'has_oiliness', label: 'Oleosidade/Brilho excessivo', description: 'Principalmente na zona T (testa, nariz, queixo)' },
            { key: 'has_large_pores', label: 'Poros dilatados', description: 'Poros visíveis, principalmente no nariz e bochechas' },
            { key: 'has_pimples', label: 'Espinhas ocasionais', description: 'Aparecem de vez em quando, especialmente antes do ciclo' },
            { key: 'has_acne', label: 'Acne persistente', description: 'Espinhas frequentes e/ou cravos constantes' }
          ].map(({ key, label, description }) => (
            <button
              key={key}
              onClick={() => setQuizData({ ...quizData, [key]: !quizData[key as keyof QuizData] })}
              className={`w-full flex items-start gap-4 p-5 rounded-xl border-3 transition-all text-left ${
                quizData[key as keyof QuizData]
                  ? 'border-purple-500 bg-purple-50 shadow-lg'
                  : 'border-stone-200 hover:border-purple-400 hover:bg-purple-50'
              }`}
            >
              <div className="mt-0.5">
                {quizData[key as keyof QuizData] ? (
                  <CheckCircle2 className="w-6 h-6 text-purple-500" />
                ) : (
                  <Circle className="w-6 h-6 text-stone-300" />
                )}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-stone-800">{label}</div>
                <div className="text-sm text-stone-600 mt-1">{description}</div>
              </div>
            </button>
          ))}
          
          <button
            onClick={() => {
              // Determinar tipo de pele baseado nas respostas
              let skinType: SkinType = 'Normal'
              if (quizData.has_oiliness && quizData.has_large_pores) {
                skinType = 'Oleosa'
              } else if (!quizData.has_oiliness && !quizData.has_large_pores) {
                skinType = 'Seca'
              } else {
                skinType = 'Mista'
              }
              setQuizData({ ...quizData, skin_type: skinType })
              setCurrentStep(2)
            }}
            className="w-full mt-6 bg-black text-white py-3 rounded-xl hover:bg-stone-800 transition-all font-bold"
          >
            Continuar
          </button>
        </div>
      )
    },

    // Pergunta 2: Manchas e Rugas (Adaptativa)
    {
      title: 'Você percebe manchas ou sinais de envelhecimento?',
      description: 'Isso nos ajuda a priorizar os ativos corretos para você',
      component: (
        <div className="space-y-3">
          {[
            { key: 'has_dark_spots', label: 'Manchas escuras ou melasma', description: 'Manchas marrons no rosto, especialmente nas bochechas' },
            { key: 'has_wrinkles', label: 'Linhas finas ou rugas', description: 'Principalmente ao redor dos olhos e testa' }
          ].map(({ key, label, description }) => (
            <button
              key={key}
              onClick={() => setQuizData({ ...quizData, [key]: !quizData[key as keyof QuizData] })}
              className={`w-full flex items-start gap-4 p-5 rounded-xl border-3 transition-all text-left ${
                quizData[key as keyof QuizData]
                  ? 'border-purple-500 bg-purple-50 shadow-lg'
                  : 'border-stone-200 hover:border-purple-400 hover:bg-purple-50'
              }`}
            >
              <div className="mt-0.5">
                {quizData[key as keyof QuizData] ? (
                  <CheckCircle2 className="w-6 h-6 text-purple-500" />
                ) : (
                  <Circle className="w-6 h-6 text-stone-300" />
                )}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-stone-800">{label}</div>
                <div className="text-sm text-stone-600 mt-1">{description}</div>
              </div>
            </button>
          ))}
          
          <button
            onClick={() => setCurrentStep(3)}
            className="w-full mt-6 bg-black text-white py-3 rounded-xl hover:bg-stone-800 transition-all font-bold"
          >
            Continuar
          </button>
        </div>
      )
    },

    // Pergunta 3: Objetivo Principal
    {
      title: 'Qual o seu maior objetivo no skincare?',
      description: 'Isso define a prioridade de ativos no seu plano personalizado',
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
                setCurrentStep(4)
              }}
              className={`p-5 rounded-xl border-3 transition-all ${
                quizData.main_goal === goal
                  ? `border-purple-500 bg-purple-50 shadow-lg`
                  : 'border-stone-200 hover:border-purple-400 hover:bg-purple-50'
              }`}
            >
              <div className="flex flex-col items-center gap-3">
                <div className={`p-3 rounded-full ${
                  quizData.main_goal === goal ? `bg-purple-500` : 'bg-stone-200'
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

    // Pergunta 4: Exposição Solar (Adaptativa)
    {
      title: 'Qual o seu nível de exposição ao sol?',
      description: 'Isso influencia a intensidade dos ativos e a proteção necessária',
      component: (
        <div className="space-y-3">
          {[
            { level: 'Baixa', description: 'Trabalho em ambiente fechado, pouca exposição' },
            { level: 'Média', description: 'Exposição moderada durante deslocamentos' },
            { level: 'Alta', description: 'Trabalho ao ar livre ou atividades externas frequentes' }
          ].map(({ level, description }) => (
            <button
              key={level}
              onClick={() => {
                setQuizData({ ...quizData, sun_exposure: level as any })
                setCurrentStep(5)
              }}
              className={`w-full flex items-start gap-4 p-5 rounded-xl border-3 transition-all text-left ${
                quizData.sun_exposure === level
                  ? 'border-purple-500 bg-purple-50 shadow-lg'
                  : 'border-stone-200 hover:border-purple-400 hover:bg-purple-50'
              }`}
            >
              <div className="flex-1">
                <div className="font-semibold text-stone-800">{level}</div>
                <div className="text-sm text-stone-600 mt-1">{description}</div>
              </div>
            </button>
          ))}
        </div>
      )
    },

    // Pergunta 5: Sensibilidade
    {
      title: 'Qual o nível de sensibilidade da sua pele?',
      description: 'Isso ajuda a ajustar a intensidade dos produtos recomendados',
      component: (
        <div className="space-y-6">
          <div className="flex items-center justify-center gap-4 py-4">
            {[1, 2, 3, 4, 5].map(level => (
              <button
                key={level}
                onClick={() => setQuizData({ ...quizData, skin_sensitivity: level })}
                className={`transition-all ${
                  quizData.skin_sensitivity === level
                    ? 'scale-125'
                    : 'scale-100 opacity-50 hover:opacity-75'
                }`}
              >
                <Flame className={`w-8 h-8 ${
                  level <= 2 ? 'text-green-500' :
                  level === 3 ? 'text-amber-500' :
                  'text-rose-500'
                }`} />
              </button>
            ))}
          </div>
          <div className="flex justify-between text-sm text-stone-600 px-2">
            <span>Nada Sensível</span>
            <span className="font-bold text-purple-600 text-2xl">{quizData.skin_sensitivity}</span>
            <span>Muito Sensível</span>
          </div>
          <button
            onClick={() => setCurrentStep(6)}
            className="w-full mt-6 bg-black text-white py-3 rounded-xl hover:bg-stone-800 transition-all font-bold"
          >
            Continuar
          </button>
        </div>
      )
    },

    // Pergunta 6: Qualidade do Sono (Adaptativa - afeta regeneração)
    {
      title: 'Como está sua qualidade de sono?',
      description: 'O sono afeta diretamente a regeneração e saúde da pele',
      component: (
        <div className="space-y-6">
          <div className="flex items-center justify-center gap-4 py-4">
            {[1, 2, 3, 4, 5].map(level => (
              <button
                key={level}
                onClick={() => setQuizData({ ...quizData, sleep_quality: level })}
                className={`transition-all ${
                  quizData.sleep_quality === level
                    ? 'scale-125'
                    : 'scale-100 opacity-50 hover:opacity-75'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                  level <= 2 ? 'bg-red-500' :
                  level === 3 ? 'bg-amber-500' :
                  'bg-green-500'
                }`}>
                  {level}
                </div>
              </button>
            ))}
          </div>
          <div className="flex justify-between text-sm text-stone-600 px-2">
            <span>Péssimo</span>
            <span className="font-bold text-purple-600 text-xl">{quizData.sleep_quality}/5</span>
            <span>Excelente</span>
          </div>
          <button
            onClick={() => setCurrentStep(7)}
            className="w-full mt-6 bg-black text-white py-3 rounded-xl hover:bg-stone-800 transition-all font-bold"
          >
            Continuar
          </button>
        </div>
      )
    },

    // Pergunta 7: Nível de Estresse (Adaptativa - afeta inflamação)
    {
      title: 'Qual o seu nível de estresse no dia a dia?',
      description: 'O estresse aumenta inflamação e pode piorar condições de pele',
      component: (
        <div className="space-y-6">
          <div className="flex items-center justify-center gap-4 py-4">
            {[1, 2, 3, 4, 5].map(level => (
              <button
                key={level}
                onClick={() => setQuizData({ ...quizData, stress_level: level })}
                className={`transition-all ${
                  quizData.stress_level === level
                    ? 'scale-125'
                    : 'scale-100 opacity-50 hover:opacity-75'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                  level <= 2 ? 'bg-green-500' :
                  level === 3 ? 'bg-amber-500' :
                  'bg-red-500'
                }`}>
                  {level}
                </div>
              </button>
            ))}
          </div>
          <div className="flex justify-between text-sm text-stone-600 px-2">
            <span>Baixo</span>
            <span className="font-bold text-purple-600 text-xl">{quizData.stress_level}/5</span>
            <span>Muito Alto</span>
          </div>
          <button
            onClick={() => setCurrentStep(8)}
            className="w-full mt-6 bg-black text-white py-3 rounded-xl hover:bg-stone-800 transition-all font-bold"
          >
            Continuar
          </button>
        </div>
      )
    },

    // Pergunta 8: Experiência com Skincare + Histórias de Sucesso
    {
      title: 'Já usa ativos fortes (Retinol, Ácidos) regularmente?',
      description: 'Define a frequência inicial de Retinol/AHA/BHA no seu ciclo',
      component: (
        <div className="space-y-6">
          {/* Histórias de Sucesso */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-stone-800">✨ Histórias de Sucesso</h3>
            <p className="text-sm text-stone-600">Veja o que outros usuários alcançaram com Elysia</p>
            
            <div className="flex items-center justify-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            
            <div className="flex items-center justify-center gap-2">
              <div className="flex -space-x-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 border-2 border-white"></div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 border-2 border-white"></div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-orange-400 border-2 border-white"></div>
              </div>
              <p className="text-sm text-stone-700 font-semibold">
                +2.500 usuários já transformaram sua pele com Elysia
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-green-700 bg-green-100 rounded-lg p-3">
              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="font-bold text-sm">Você está pronto para transformar sua vida!</p>
            </div>
          </div>

          {/* Opções de Experiência */}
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
                color: 'purple',
                description: 'Pele adaptada, podemos intensificar'
              }
            ].map(({ exp, label, icon: Icon, color, description }) => (
              <button
                key={exp}
                onClick={() => {
                  if (isSubmitting) return // Prevenir duplo clique
                  setQuizData({ ...quizData, skincare_experience: exp })
                  handleSubmit()
                }}
                disabled={isSubmitting}
                className={`w-full flex items-center gap-4 p-5 rounded-xl border-3 transition-all ${
                  quizData.skincare_experience === exp
                    ? `border-purple-500 bg-purple-50 shadow-lg`
                    : 'border-stone-200 hover:border-purple-400 hover:bg-purple-50'
                } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isSubmitting && quizData.skincare_experience === exp ? (
                  <Loader2 className="w-5 h-5 text-purple-500 animate-spin" />
                ) : (
                  <div className={`p-2 rounded-lg ${
                    quizData.skincare_experience === exp ? `bg-purple-500` : 'bg-stone-200'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      quizData.skincare_experience === exp ? 'text-white' : 'text-stone-600'
                    }`} />
                  </div>
                )}
                <div className="flex-1 text-left">
                  <div className="font-semibold text-stone-800">{label}</div>
                  <div className="text-sm text-stone-600">{description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )
    }
  ]

  if (checkingExistingData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto" />
          <p className="text-stone-600">Verificando seus dados...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white">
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
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-2xl p-8 shadow-xl space-y-6">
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
        </div>
      </main>

      <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { getCurrentUser, logoutUser, isPremiumUser } from '@/lib/auth-helpers'
import { 
  Sparkles, 
  LogOut, 
  User, 
  Crown,
  Calendar,
  Sun,
  Moon,
  Info,
  Lock,
  CheckCircle,
  Target,
  Flame,
  Droplet
} from 'lucide-react'

interface UserProfile {
  id: string
  skin_type: string
  main_goal: string
  skincare_experience: string
  quiz_completed: boolean
  is_premium: boolean
}

interface DaySchedule {
  day: string
  morning: Array<{ product: string; brand?: string; howToUse?: string }>
  night: Array<{ product: string; brand?: string; howToUse?: string }>
  explanation?: string
}

// Instruções de uso Premium
const USAGE_INSTRUCTIONS: Record<string, string> = {
  'Retinol': 'Aplique 2-3 gotas no rosto limpo e seco. Aguarde 20 minutos antes do hidratante. Use apenas à noite. Comece 2x/semana.',
  'AHA': 'Use apenas à noite, 2-3x/semana. Aplique em pele limpa e seca. Evite área dos olhos. Sempre use FPS 50+ no dia seguinte.',
  'BHA': 'Aplique à noite em pele limpa. Pode ser usado diariamente após adaptação. Foque em áreas oleosas (zona T).',
  'Vitamina C': 'Aplique 3-4 gotas pela manhã após limpeza. Aguarde absorção completa (2-3 min) antes do protetor solar.',
  'Niacinamida': 'Aplique 2-3 gotas após limpeza, manhã e/ou noite. Pode ser usado com qualquer ativo.',
  'Ceramidas': 'Use como último passo da rotina noturna. Sela a barreira e retém hidratação.',
  'Hidratante': 'Aplique generosamente após séruns. Manhã e noite.',
  'Protetor Solar': 'Último passo da manhã. Aplique 2 dedos de produto. Reaplique a cada 2-3 horas se exposição solar.'
}

export default function AppPage() {
  const router = useRouter()
  const supabase = createClient()
  
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isPremium, setIsPremium] = useState(false)
  const [weeklySchedule, setWeeklySchedule] = useState<DaySchedule[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        router.push('/')
        return
      }

      setUser(currentUser)

      // Carregar perfil do usuário
      const { data: profileData, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', currentUser.id)
        .single()

      if (error || !profileData || !profileData.quiz_completed) {
        router.push('/quiz')
        return
      }

      setProfile(profileData)
      
      const premium = await isPremiumUser(currentUser.id)
      setIsPremium(premium)

      // Gerar ciclo semanal
      generateWeeklyCycle(profileData, premium)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateWeeklyCycle = (profile: UserProfile, isPremium: boolean) => {
    const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
    const schedule: DaySchedule[] = []

    // Definir frequência baseada na experiência
    let activeFrequency = 2
    if (profile.skincare_experience === 'Intermediário') activeFrequency = 3
    if (profile.skincare_experience === 'Avançado') activeFrequency = 4

    // Criar padrão de dias com ativos fortes
    const cyclePattern: boolean[] = []
    for (let i = 0; i < 7; i++) {
      cyclePattern.push(i < activeFrequency)
    }
    // Embaralhar para distribuição aleatória
    const shuffled = cyclePattern.sort(() => Math.random() - 0.5)

    // Determinar ativo principal baseado no objetivo
    let mainActive = 'Retinol'
    if (profile.main_goal === 'Controle de Acne') mainActive = 'BHA (Ácido Salicílico)'
    if (profile.main_goal === 'Clareamento de Manchas') mainActive = 'Vitamina C + AHA'

    days.forEach((day, index) => {
      const useStrongActive = shuffled[index]
      const morningRoutine = []
      const nightRoutine = []

      // Manhã
      if (profile.main_goal !== 'Controle de Acne') {
        morningRoutine.push({
          product: 'Sérum Vitamina C 15%',
          brand: 'La Roche-Posay',
          howToUse: isPremium ? USAGE_INSTRUCTIONS['Vitamina C'] : undefined
        })
      } else {
        morningRoutine.push({
          product: 'Sérum Niacinamida 10%',
          brand: 'The Ordinary',
          howToUse: isPremium ? USAGE_INSTRUCTIONS['Niacinamida'] : undefined
        })
      }

      morningRoutine.push({
        product: 'Protetor Solar FPS 50+',
        brand: 'Isdin',
        howToUse: isPremium ? USAGE_INSTRUCTIONS['Protetor Solar'] : undefined
      })

      // Noite
      if (useStrongActive && profile.skincare_experience !== 'Iniciante') {
        if (profile.main_goal === 'Controle de Acne') {
          nightRoutine.push({
            product: 'Gel BHA 2% Salicílico',
            brand: 'Paula\'s Choice',
            howToUse: isPremium ? USAGE_INSTRUCTIONS['BHA'] : undefined
          })
        } else if (profile.main_goal === 'Prevenção Antienvelhecimento') {
          nightRoutine.push({
            product: 'Sérum Retinol 0.3%',
            brand: 'CeraVe',
            howToUse: isPremium ? USAGE_INSTRUCTIONS['Retinol'] : undefined
          })
        } else {
          nightRoutine.push({
            product: 'Tônico AHA Glicólico 7%',
            brand: 'The Ordinary',
            howToUse: isPremium ? USAGE_INSTRUCTIONS['AHA'] : undefined
          })
        }

        nightRoutine.push({
          product: 'Creme Hidratante Reparador',
          brand: 'CeraVe',
          howToUse: isPremium ? USAGE_INSTRUCTIONS['Hidratante'] : undefined
        })
      } else {
        // Dia de recuperação
        nightRoutine.push({
          product: 'Sérum Niacinamida 10%',
          brand: 'The Ordinary',
          howToUse: isPremium ? USAGE_INSTRUCTIONS['Niacinamida'] : undefined
        })

        nightRoutine.push({
          product: 'Creme de Barreira com Ceramidas',
          brand: 'CeraVe',
          howToUse: isPremium ? USAGE_INSTRUCTIONS['Ceramidas'] : undefined
        })
      }

      schedule.push({
        day,
        morning: morningRoutine,
        night: nightRoutine,
        explanation: isPremium ? (useStrongActive 
          ? 'Noite de ativo forte: acelera renovação celular em 30%. Hidratante reparador compensa a descamação e mantém barreira íntegra.'
          : 'Noite de recuperação: foco em fortalecer barreira (+40% ceramidas) e reter água. Essencial para tolerância aos ativos.') : undefined
      })
    })

    setWeeklySchedule(schedule)
  }

  const handleLogout = async () => {
    await logoutUser()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-stone-600">Carregando seu plano...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-teal-500" />
              <h1 className="text-xl font-bold text-stone-800">Elysia</h1>
              {isPremium && (
                <span className="px-2 py-1 bg-gradient-to-r from-teal-500 to-rose-500 text-white text-xs rounded-full font-semibold flex items-center gap-1">
                  <Crown className="w-3 h-3" /> Premium
                </span>
              )}
            </div>
            
            {user && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-stone-600">
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">{user.full_name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 hover:bg-stone-100 rounded-lg transition-all"
                  title="Sair"
                >
                  <LogOut className="w-4 h-4 text-stone-600" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Profile Summary */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-stone-800">Seu Ciclo Semanal Otimizado</h2>
            <p className="text-stone-600">Rotina personalizada baseada no seu perfil</p>
          </div>

          {profile && (
            <div className="bg-gradient-to-r from-teal-50 to-rose-50 rounded-2xl p-6">
              <div className="grid sm:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-teal-600">{profile.main_goal}</div>
                  <div className="text-sm text-stone-600">Objetivo</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-teal-600 capitalize">{profile.skin_type}</div>
                  <div className="text-sm text-stone-600">Tipo de Pele</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-teal-600">{profile.skincare_experience}</div>
                  <div className="text-sm text-stone-600">Experiência</div>
                </div>
              </div>
            </div>
          )}

          {/* Premium Health Alerts */}
          {profile && (
            <PremiumHealthAlerts 
              isPremium={isPremium} 
              barrierStatus={profile.skin_type === 'Seca' ? 'comprometida' : 'normal'} 
            />
          )}

          {/* Weekly Schedule */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {weeklySchedule.map((day, index) => (
              <div key={index} className="bg-white rounded-2xl p-5 space-y-4 hover:shadow-lg transition-all">
                <h3 className="font-bold text-stone-800 text-lg border-b-2 border-teal-400 pb-2">
                  {day.day}
                </h3>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-amber-600 font-semibold text-sm">
                    <Sun className="w-4 h-4" /> Manhã
                  </div>
                  {day.morning.map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="text-sm text-stone-700 font-medium">• {item.product}</div>
                      {item.brand && (
                        <div className="text-xs text-stone-500 pl-3">({item.brand})</div>
                      )}
                      {isPremium && item.howToUse && (
                        <div className="text-xs text-teal-600 pl-3 italic">{item.howToUse}</div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm">
                    <Moon className="w-4 h-4" /> Noite
                  </div>
                  {day.night.map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="text-sm text-stone-700 font-medium">• {item.product}</div>
                      {item.brand && (
                        <div className="text-xs text-stone-500 pl-3">({item.brand})</div>
                      )}
                      {isPremium && item.howToUse && (
                        <div className="text-xs text-teal-600 pl-3 italic">{item.howToUse}</div>
                      )}
                    </div>
                  ))}
                </div>
                
                {isPremium && day.explanation && (
                  <div className="bg-teal-50 rounded-lg p-3 text-xs text-stone-700 leading-relaxed">
                    <div className="flex items-center gap-1 text-teal-700 font-semibold mb-1">
                      <Info className="w-3 h-3" />
                      <span>Por quê?</span>
                    </div>
                    {day.explanation}
                  </div>
                )}
                
                {!isPremium && (
                  <div className="bg-stone-100 rounded-lg p-3 text-center">
                    <Lock className="w-4 h-4 text-stone-400 mx-auto mb-1" />
                    <p className="text-xs text-stone-600">Explicações detalhadas no Premium</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pricing Cards */}
          <div className="grid sm:grid-cols-2 gap-6 mt-12">
            <div className="bg-white rounded-2xl p-8 border-2 border-stone-200">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-stone-800">Básico</h3>
                <div className="text-4xl font-bold text-stone-800">Grátis</div>
                <ul className="space-y-3 text-stone-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-teal-500" />
                    Ciclo semanal personalizado
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-teal-500" />
                    Recomendações de produtos
                  </li>
                </ul>
                <button className="w-full bg-stone-200 text-stone-800 py-3 rounded-xl hover:bg-stone-300 transition-all font-semibold">
                  Plano Atual
                </button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl p-8 text-white relative overflow-hidden">
              <div className="absolute top-4 right-4">
                <Crown className="w-8 h-8 text-amber-300" />
              </div>
              <div className="space-y-4">
                <h3 className="text-2xl font-bold">Premium</h3>
                <div>
                  <div className="text-4xl font-bold">R$ 19,90<span className="text-lg font-normal">/mês</span></div>
                  <div className="text-sm opacity-90 mt-1">ou R$ 199,00/ano (R$ 16,58/mês)</div>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold">Instruções Detalhadas de Uso</div>
                      <div className="text-sm opacity-90">Como aplicar cada produto corretamente</div>
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold">Explicações Científicas</div>
                      <div className="text-sm opacity-90">Entenda cada processo com dados reais</div>
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold">Alertas de Saúde</div>
                      <div className="text-sm opacity-90">Nutrição e hidratação personalizados</div>
                    </div>
                  </li>
                </ul>
                <button className="w-full bg-white text-teal-600 py-3 rounded-xl hover:bg-stone-50 transition-all font-semibold">
                  Desbloquear Premium
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

// Componente de Alertas Premium
function PremiumHealthAlerts({ isPremium, barrierStatus }: { isPremium: boolean; barrierStatus: string }) {
  if (!isPremium) {
    return (
      <div className="p-4 bg-yellow-100 text-yellow-800 rounded-xl">
        <p className="font-bold">Upgrade Premium:</p>
        <p className="text-sm">Desbloqueie alertas de hidratação e nutrição para otimizar a saúde da sua pele de dentro para fora.</p>
      </div>
    )
  }

  return (
    <div className="p-4 bg-violet-100 text-violet-800 rounded-xl space-y-2">
      <h3 className="font-bold text-lg flex items-center gap-2">
        <Sparkles className="w-5 h-5" />
        💡 Alertas de Saúde Premium
      </h3>
      <ul className="list-disc list-inside space-y-1">
        <li>💦 <strong>Consumo de Água:</strong> Meta do dia: 2.8 Litros (Ajuste para clima).</li>
        <li>🥦 <strong>Foco Alimentar:</strong> Sugerimos consumir Alimentos Ricos em <strong>Ômega-3</strong> (Salmão, Nozes) esta semana para auxiliar na reparação da barreira cutânea.</li>
        {barrierStatus === 'comprometida' && (
          <li className="text-red-600">⚠️ <strong>Evite:</strong> Alimentos ricos em açúcar refinado para controlar a inflamação da barreira.</li>
        )}
      </ul>
    </div>
  )
}

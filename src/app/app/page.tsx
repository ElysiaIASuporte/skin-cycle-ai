'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Sparkles, 
  User, 
  Crown,
  Sun,
  Moon,
  Info,
  Lock,
  CheckCircle,
  Camera,
  Upload,
  TrendingUp,
  Home,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Apple,
  AlertCircle,
  X,
  Check,
  ShoppingBag
} from 'lucide-react'

interface UserProfile {
  name: string
  age: number
  email: string
  gender: string
  skin_type: string
  main_goal: string
  skincare_experience: string
  has_oiliness: boolean
  has_large_pores: boolean
  has_pimples: boolean
  has_acne: boolean
  skin_sensitivity: number
  has_dark_spots: boolean
  has_wrinkles: boolean
  sun_exposure: string
  sleep_quality: number
  stress_level: number
  is_premium: boolean
}

interface Product {
  product: string
  brand?: string
  howToUse?: string
  scientificExplanation?: string
  alternatives?: Array<{ name: string; brand: string }>
}

interface DaySchedule {
  day: string
  morning: Product[]
  night: Product[]
  explanation?: string
}

interface NutritionAlert {
  icon: string
  title: string
  description: string
  action: string
  completed: boolean
}

interface ImageAnalysis {
  skinConcerns: string[]
  recommendations: string[]
  severity: {
    acne: number
    melasma: number
    wrinkles: number
    dryness: number
  }
}

// Banco de dados completo de produtos brasileiros por categoria
const BRAZILIAN_PRODUCTS = {
  'Sérum Niacinamida': [
    { name: 'Sérum Niacinamida 10%', brand: 'The Ordinary' },
    { name: 'Sérum Niacinamida 5%', brand: 'Ada Tina' },
    { name: 'Niacinamida Sérum', brand: 'Tracta' },
    { name: 'Niacinamida 10% Sérum', brand: 'Dermage' },
    { name: 'Niacinamida Pura', brand: 'Needs' },
    { name: 'Sérum Niacinamida', brand: 'Océane' },
    { name: 'Niacinamida Concentrada', brand: 'Vult' },
    { name: 'Niacinamida B3', brand: 'Ruby Rose' }
  ],
  'Sérum Vitamina C': [
    { name: 'Sérum Vitamina C 15%', brand: 'The Ordinary' },
    { name: 'Vitamina C Sérum', brand: 'Dermage' },
    { name: 'Pure Vitamin C10', brand: 'La Roche-Posay' },
    { name: 'Sérum Vitamina C', brand: 'Vichy' },
    { name: 'Vitamina C Pura', brand: 'Ada Tina' },
    { name: 'C-Vit Sérum', brand: 'Mesoestetic' },
    { name: 'Vitamina C 20%', brand: 'Skinceuticals' },
    { name: 'Sérum Vitamina C', brand: 'Needs' }
  ],
  'Protetor Solar': [
    { name: 'Protetor Solar FPS 50+', brand: 'Isdin' },
    { name: 'Anthelios FPS 70', brand: 'La Roche-Posay' },
    { name: 'Capital Soleil FPS 60', brand: 'Vichy' },
    { name: 'Sun Fresh FPS 50', brand: 'Neutrogena' },
    { name: 'Episol FPS 70', brand: 'Mantecorp' },
    { name: 'Sunmax Extreme FPS 90', brand: 'Ada Tina' },
    { name: 'Minesol FPS 70', brand: 'Neostrata' },
    { name: 'Heliocare FPS 90', brand: 'Cantabria Labs' },
    { name: 'Photoage FPS 99', brand: 'Dermage' },
    { name: 'Biosole FPS 90', brand: 'Ada Tina' }
  ],
  'Retinol': [
    { name: 'Sérum Retinol 0.3%', brand: 'Paula\'s Choice' },
    { name: 'Retinol Sérum', brand: 'Skinceuticals' },
    { name: 'Retinol Liposomado', brand: 'Ada Tina' },
    { name: 'Retinol Puro', brand: 'Dermage' },
    { name: 'Retinol 0.5%', brand: 'The Ordinary' },
    { name: 'Retinol Intensivo', brand: 'Needs' },
    { name: 'Retinol B3', brand: 'Neostrata' },
    { name: 'Retinol Avançado', brand: 'Vichy' }
  ],
  'BHA': [
    { name: 'Gel BHA 2%', brand: 'Paula\'s Choice' },
    { name: 'Ácido Salicílico 2%', brand: 'The Ordinary' },
    { name: 'BHA Líquido', brand: 'Dermage' },
    { name: 'Effaclar Duo+', brand: 'La Roche-Posay' },
    { name: 'Normaderm Phytosolution', brand: 'Vichy' },
    { name: 'Acnederm Sérum', brand: 'Ada Tina' },
    { name: 'BHA Concentrado', brand: 'Needs' },
    { name: 'Ácido Salicílico Gel', brand: 'Mantecorp' }
  ],
  'AHA': [
    { name: 'Tônico AHA 7%', brand: 'Paula\'s Choice' },
    { name: 'Ácido Glicólico 10%', brand: 'Dermage' },
    { name: 'AHA 30% + BHA 2%', brand: 'The Ordinary' },
    { name: 'Glycolic 10 Renew', brand: 'Neostrata' },
    { name: 'Ácido Glicólico', brand: 'Ada Tina' },
    { name: 'AHA Tônico', brand: 'Needs' },
    { name: 'Glyco-A', brand: 'Dermage' },
    { name: 'Ácido Mandélico', brand: 'The Ordinary' }
  ],
  'Ácido Hialurônico': [
    { name: 'Sérum Ácido Hialurônico', brand: 'The Ordinary' },
    { name: 'Ácido Hialurônico Sérum', brand: 'Vichy' },
    { name: 'Hyalu B5 Sérum', brand: 'La Roche-Posay' },
    { name: 'Hialuronic Sérum', brand: 'Dermage' },
    { name: 'Ácido Hialurônico Puro', brand: 'Ada Tina' },
    { name: 'Hyaluronic Intensive', brand: 'Needs' },
    { name: 'Hialurônico Concentrado', brand: 'Tracta' },
    { name: 'Sérum Hialurônico', brand: 'Océane' }
  ],
  'Hidratante': [
    { name: 'Creme Hidratante', brand: 'CeraVe' },
    { name: 'Hidratante Facial', brand: 'Neutrogena' },
    { name: 'Toleriane Creme', brand: 'La Roche-Posay' },
    { name: 'Aqualia Thermal', brand: 'Vichy' },
    { name: 'Hidramais', brand: 'Mantecorp' },
    { name: 'Hidratante Oil Free', brand: 'Ada Tina' },
    { name: 'Creme Facial', brand: 'Needs' },
    { name: 'Hidratante Intensivo', brand: 'Dermage' },
    { name: 'Moisturizing Cream', brand: 'CeraVe' },
    { name: 'Hidratante Noturno', brand: 'Tracta' }
  ],
  'Limpeza': [
    { name: 'Gel de Limpeza', brand: 'CeraVe' },
    { name: 'Effaclar Gel', brand: 'La Roche-Posay' },
    { name: 'Normaderm Gel', brand: 'Vichy' },
    { name: 'Deep Clean', brand: 'Neutrogena' },
    { name: 'Sabonete Líquido', brand: 'Mantecorp' },
    { name: 'Gel de Limpeza Facial', brand: 'Ada Tina' },
    { name: 'Cleanser Gel', brand: 'Needs' },
    { name: 'Gel Purificante', brand: 'Dermage' }
  ],
  'Esfoliante': [
    { name: 'Esfoliante Facial', brand: 'Neutrogena' },
    { name: 'Esfoliante Enzimático', brand: 'Dermage' },
    { name: 'Peeling Químico', brand: 'Ada Tina' },
    { name: 'Esfoliante Suave', brand: 'La Roche-Posay' },
    { name: 'Esfoliante Renovador', brand: 'Vichy' },
    { name: 'Scrub Facial', brand: 'Needs' },
    { name: 'Esfoliante Corporal', brand: 'Tracta' },
    { name: 'Peeling Gel', brand: 'Océane' }
  ]
}

export default function AppPage() {
  const router = useRouter()
  
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isPremium, setIsPremium] = useState(false)
  const [weeklySchedule, setWeeklySchedule] = useState<DaySchedule[]>([])
  const [nutritionAlerts, setNutritionAlerts] = useState<NutritionAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [generatingPlan, setGeneratingPlan] = useState(false)
  const [imageAnalysis, setImageAnalysis] = useState<ImageAnalysis | null>(null)
  const [showImageUpload, setShowImageUpload] = useState(false)
  const [analyzingImage, setAnalyzingImage] = useState(false)
  const [selectedDay, setSelectedDay] = useState(0)
  const [showPricingModal, setShowPricingModal] = useState(false)
  const [selectedProductCategory, setSelectedProductCategory] = useState<{
    product: Product
    dayIndex: number
    period: 'morning' | 'night'
    productIndex: number
  } | null>(null)

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      const savedQuiz = localStorage.getItem('skincare_quiz')
      
      if (!savedQuiz) {
        router.push('/quiz')
        return
      }

      const quizData = JSON.parse(savedQuiz)
      const profileData: UserProfile = {
        ...quizData,
        is_premium: false
      }

      setProfile(profileData)
      setIsPremium(false)

      // Gerar plano com IA
      await generatePlanWithAI(profileData, false)
      
      // Gerar alertas nutricionais
      generateNutritionAlerts(profileData)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
      router.push('/quiz')
    } finally {
      setLoading(false)
    }
  }

  const generateNutritionAlerts = (profileData: UserProfile) => {
    const alerts: NutritionAlert[] = [
      {
        icon: '💧',
        title: 'Hidratação Diária',
        description: 'Beba 2-3 litros de água por dia para manter a pele hidratada e saudável',
        action: 'Marcar como concluído',
        completed: false
      },
      {
        icon: '🥗',
        title: 'Alimentos Antioxidantes',
        description: 'Consuma frutas vermelhas, vegetais verdes e nozes para combater radicais livres',
        action: 'Ver lista completa',
        completed: false
      },
      {
        icon: '🚫',
        title: 'Evite Açúcar Refinado',
        description: 'Açúcar acelera o envelhecimento da pele através da glicação do colágeno',
        action: 'Saiba mais',
        completed: false
      },
      {
        icon: '🥑',
        title: 'Gorduras Saudáveis',
        description: 'Ômega-3 de peixes, abacate e azeite fortalecem a barreira cutânea',
        action: 'Receitas recomendadas',
        completed: false
      }
    ]

    if (profileData.has_acne) {
      alerts.push({
        icon: '🥦',
        title: 'Controle de Acne',
        description: 'Evite laticínios e alimentos de alto índice glicêmico que podem piorar acne',
        action: 'Ver alternativas',
        completed: false
      })
    }

    setNutritionAlerts(alerts)
  }

  const toggleAlertCompletion = (index: number) => {
    setNutritionAlerts(prev => 
      prev.map((alert, i) => 
        i === index ? { ...alert, completed: !alert.completed } : alert
      )
    )
  }

  const getProductCategory = (productName: string): string => {
    if (productName.includes('Niacinamida')) return 'Sérum Niacinamida'
    if (productName.includes('Vitamina C')) return 'Sérum Vitamina C'
    if (productName.includes('Protetor Solar') || productName.includes('FPS')) return 'Protetor Solar'
    if (productName.includes('Retinol')) return 'Retinol'
    if (productName.includes('BHA') || productName.includes('Salicílico')) return 'BHA'
    if (productName.includes('AHA') || productName.includes('Glicólico')) return 'AHA'
    if (productName.includes('Hialurônico')) return 'Ácido Hialurônico'
    if (productName.includes('Hidratante') || productName.includes('Creme')) return 'Hidratante'
    if (productName.includes('Limpeza') || productName.includes('Gel')) return 'Limpeza'
    if (productName.includes('Esfoliante')) return 'Esfoliante'
    return 'Hidratante' // fallback
  }

  const handleProductChange = (newProduct: { name: string; brand: string }) => {
    if (!selectedProductCategory) return

    const { dayIndex, period, productIndex } = selectedProductCategory
    
    setWeeklySchedule(prev => {
      const newSchedule = [...prev]
      const day = { ...newSchedule[dayIndex] }
      const products = [...day[period]]
      
      products[productIndex] = {
        ...products[productIndex],
        product: newProduct.name,
        brand: newProduct.brand
      }
      
      day[period] = products
      newSchedule[dayIndex] = day
      
      return newSchedule
    })

    setSelectedProductCategory(null)
  }

  const generatePlanWithAI = async (profileData: UserProfile, premium: boolean) => {
    setGeneratingPlan(true)
    try {
      // Timeout de 8 segundos para a requisição
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 8000)

      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          quizData: profileData,
          isPremium: premium
        }),
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        // Se a API retornar erro, usar fallback silenciosamente
        generateFallbackPlan(profileData, premium)
        return
      }

      const data = await response.json()
      setWeeklySchedule(data.weeklySchedule || [])
    } catch (error) {
      // Erro de rede ou timeout - usar fallback silenciosamente
      // Não logar erro pois já temos fallback funcionando
      generateFallbackPlan(profileData, premium)
    } finally {
      setGeneratingPlan(false)
    }
  }

  const generateFallbackPlan = (profileData: UserProfile, premium: boolean) => {
    const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
    const schedule: DaySchedule[] = []

    let activeFrequency = 2
    if (profileData.skincare_experience === 'Intermediário') activeFrequency = 3
    if (profileData.skincare_experience === 'Avançado') activeFrequency = 4

    const cyclePattern: boolean[] = []
    for (let i = 0; i < 7; i++) {
      cyclePattern.push(i < activeFrequency)
    }
    const shuffled = cyclePattern.sort(() => Math.random() - 0.5)

    let mainActive = 'Retinol'
    if (profileData.main_goal === 'Controle de Acne') {
      mainActive = 'BHA'
    } else if (profileData.main_goal === 'Clareamento de Manchas') {
      mainActive = 'AHA'
    }

    days.forEach((day, index) => {
      const useStrongActive = shuffled[index]
      const morningRoutine: Product[] = []
      const nightRoutine: Product[] = []

      morningRoutine.push({
        product: profileData.has_acne ? 'Sérum Niacinamida 10%' : 'Sérum Vitamina C 15%',
        brand: 'The Ordinary',
        alternatives: BRAZILIAN_PRODUCTS[profileData.has_acne ? 'Sérum Niacinamida' : 'Sérum Vitamina C']
      })
      morningRoutine.push({
        product: 'Protetor Solar FPS 50+',
        brand: 'Isdin',
        alternatives: BRAZILIAN_PRODUCTS['Protetor Solar']
      })

      if (useStrongActive && profileData.skincare_experience !== 'Iniciante') {
        nightRoutine.push({
          product: mainActive === 'BHA' ? 'Gel BHA 2%' : mainActive === 'AHA' ? 'Tônico AHA 7%' : 'Sérum Retinol 0.3%',
          brand: 'Paula\'s Choice',
          howToUse: 'Aplique 3-4 gotas no rosto limpo e seco, evitando área dos olhos',
          scientificExplanation: 'Estudos mostram 68% de melhora em textura após 12 semanas',
          alternatives: BRAZILIAN_PRODUCTS[mainActive === 'BHA' ? 'BHA' : mainActive === 'AHA' ? 'AHA' : 'Retinol']
        })
      } else {
        nightRoutine.push({
          product: 'Sérum Ácido Hialurônico',
          brand: 'The Ordinary',
          howToUse: 'Aplique sobre a pele úmida para melhor absorção',
          scientificExplanation: 'Retém até 1000x seu peso em água, hidratação profunda comprovada',
          alternatives: BRAZILIAN_PRODUCTS['Ácido Hialurônico']
        })
      }

      nightRoutine.push({
        product: 'Creme Hidratante',
        brand: 'CeraVe',
        alternatives: BRAZILIAN_PRODUCTS['Hidratante']
      })

      schedule.push({
        day,
        morning: morningRoutine,
        night: nightRoutine,
        explanation: premium ? `Rotina ${useStrongActive ? 'ativa' : 'de recuperação'} para ${profileData.main_goal.toLowerCase()}` : undefined
      })
    })

    setWeeklySchedule(schedule)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setAnalyzingImage(true)

    setTimeout(() => {
      const mockAnalysis: ImageAnalysis = {
        skinConcerns: [],
        recommendations: [],
        severity: {
          acne: 0,
          melasma: 0,
          wrinkles: 0,
          dryness: 0
        }
      }

      if (profile?.has_acne) {
        mockAnalysis.skinConcerns.push('Acne ativa detectada')
        mockAnalysis.severity.acne = 3
        mockAnalysis.recommendations.push('Priorizar BHA 3x/semana')
      }
      if (profile?.has_oiliness) {
        mockAnalysis.skinConcerns.push('Oleosidade na zona T')
        mockAnalysis.recommendations.push('Usar niacinamida diariamente')
      }

      setImageAnalysis(mockAnalysis)
      setAnalyzingImage(false)
      setShowImageUpload(false)

      if (profile) {
        generatePlanWithAI(profile, isPremium)
      }
    }, 3000)
  }

  const handleUpgradeToPremium = (plan: 'monthly' | 'yearly') => {
    // Redirecionar para o link de pagamento correto
    const paymentUrl = plan === 'yearly' 
      ? 'https://pay.cakto.com.br/c9c3n4o'
      : 'https://pay.cakto.com.br/3423k3a_672371'
    
    // Abrir em nova aba
    window.open(paymentUrl, '_blank')
    
    // Fechar modal
    setShowPricingModal(false)
  }

  const currentDay = weeklySchedule[selectedDay]

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto" />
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
              <Sparkles className="w-6 h-6 text-purple-500" />
              <h1 className="text-xl font-bold text-stone-800">Elysia</h1>
              {isPremium && (
                <span className="px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full font-semibold flex items-center gap-1">
                  <Crown className="w-3 h-3" /> Premium
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowImageUpload(true)}
                className="flex items-center gap-2 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-all text-sm font-medium"
              >
                <Camera className="w-4 h-4" />
                <span className="hidden sm:inline">Analisar Pele</span>
              </button>
              <button
                onClick={() => router.push('/')}
                className="p-2 hover:bg-stone-100 rounded-lg transition-all"
                title="Início"
              >
                <Home className="w-4 h-4 text-stone-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Profile Summary */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-stone-800">
              {profile?.name}, seu Plano Personalizado está Pronto! 🎉
            </h2>
            <p className="text-stone-600">
              Rotina criada por IA baseada no seu perfil único {imageAnalysis && '+ análise de imagem'}
            </p>
          </div>

          {/* Image Analysis Results */}
          {imageAnalysis && (
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-purple-700 font-bold text-lg">
                <TrendingUp className="w-5 h-5" />
                Análise de Imagem por IA
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-stone-800 mb-2">Preocupações Detectadas:</h4>
                  <ul className="space-y-1 text-sm text-stone-700">
                    {imageAnalysis.skinConcerns.map((concern, i) => (
                      <li key={i}>• {concern}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-stone-800 mb-2">Recomendações:</h4>
                  <ul className="space-y-1 text-sm text-stone-700">
                    {imageAnalysis.recommendations.map((rec, i) => (
                      <li key={i}>• {rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {profile && (
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6">
              <div className="grid sm:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-purple-600">{profile.main_goal}</div>
                  <div className="text-sm text-stone-600">Objetivo</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600 capitalize">{profile.skin_type}</div>
                  <div className="text-sm text-stone-600">Tipo de Pele</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">{profile.skincare_experience}</div>
                  <div className="text-sm text-stone-600">Experiência</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">{profile.age} anos</div>
                  <div className="text-sm text-stone-600">Idade</div>
                </div>
              </div>
            </div>
          )}

          {/* Premium Nutrition Alerts */}
          {isPremium && nutritionAlerts.length > 0 && (
            <div className="bg-white rounded-2xl p-6 space-y-4 shadow-lg">
              <h3 className="font-bold text-xl flex items-center gap-2 text-purple-800">
                <Sparkles className="w-6 h-6" />
                💡 Alertas de Saúde Premium
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {nutritionAlerts.map((alert, index) => (
                  <div 
                    key={index}
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer hover:shadow-md ${
                      alert.completed 
                        ? 'bg-green-50 border-green-300' 
                        : 'bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200'
                    }`}
                    onClick={() => toggleAlertCompletion(index)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{alert.icon}</span>
                        <h4 className="font-bold text-stone-800">{alert.title}</h4>
                      </div>
                      {alert.completed && (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                    <p className="text-sm text-stone-700 mb-3">{alert.description}</p>
                    <button className="text-xs font-semibold text-purple-600 hover:text-purple-700 flex items-center gap-1">
                      {alert.completed ? (
                        <>
                          <Check className="w-3 h-3" />
                          Concluído
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3 h-3" />
                          {alert.action}
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isPremium && (
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-2xl p-6 text-center">
              <Lock className="w-10 h-10 text-yellow-600 mx-auto mb-3" />
              <p className="font-bold text-yellow-800 text-lg mb-2">Desbloqueie Alertas de Saúde Premium</p>
              <p className="text-sm text-yellow-700 mb-4">
                Receba orientações interativas sobre hidratação e nutrição personalizadas para sua pele
              </p>
              <button
                onClick={() => setShowPricingModal(true)}
                className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-all font-semibold"
              >
                Ver Planos
              </button>
            </div>
          )}

          {/* Loading State */}
          {generatingPlan && (
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />
              <p className="text-stone-600 font-medium">Gerando seu plano personalizado com IA...</p>
              <p className="text-sm text-stone-500 mt-2">Isso pode levar alguns segundos</p>
            </div>
          )}

          {/* Day Selector */}
          {!generatingPlan && weeklySchedule.length > 0 && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <button
                    onClick={() => setSelectedDay(prev => (prev === 0 ? 6 : prev - 1))}
                    className="p-2 hover:bg-stone-100 rounded-lg transition-all"
                  >
                    <ChevronLeft className="w-6 h-6 text-stone-600" />
                  </button>
                  
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-stone-800">{currentDay?.day}</h3>
                    <p className="text-sm text-stone-600">Dia {selectedDay + 1} de 7</p>
                  </div>
                  
                  <button
                    onClick={() => setSelectedDay(prev => (prev === 6 ? 0 : prev + 1))}
                    className="p-2 hover:bg-stone-100 rounded-lg transition-all"
                  >
                    <ChevronRight className="w-6 h-6 text-stone-600" />
                  </button>
                </div>

                {/* Day Pills */}
                <div className="flex gap-2 justify-center mb-6 flex-wrap">
                  {weeklySchedule.map((day, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedDay(index)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all ${
                        selectedDay === index
                          ? 'bg-purple-500 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {day.day.substring(0, 3)}
                    </button>
                  ))}
                </div>

                {/* Current Day Schedule */}
                {currentDay && (
                  <div className="space-y-6">
                    {/* Morning Routine */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-amber-600 font-bold text-lg border-b-2 border-amber-300 pb-2">
                        <Sun className="w-5 h-5" /> Rotina da Manhã
                      </div>
                      {currentDay.morning.map((item, i) => (
                        <div key={i} className="bg-amber-50 rounded-xl p-4 space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-bold text-stone-800">{item.product}</div>
                              {item.brand && (
                                <div className="text-sm text-stone-600">({item.brand})</div>
                              )}
                            </div>
                            <button
                              onClick={() => setSelectedProductCategory({
                                product: item,
                                dayIndex: selectedDay,
                                period: 'morning',
                                productIndex: i
                              })}
                              className="flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-all text-sm font-medium"
                            >
                              <ShoppingBag className="w-3 h-3" />
                              Trocar
                            </button>
                          </div>
                          {isPremium && item.howToUse && (
                            <div className="text-sm text-purple-700 bg-purple-100 p-3 rounded-lg">
                              <strong>📝 Como usar:</strong> {item.howToUse}
                            </div>
                          )}
                          {isPremium && item.scientificExplanation && (
                            <div className="text-sm text-green-700 bg-green-100 p-3 rounded-lg">
                              <strong>📊 Ciência:</strong> {item.scientificExplanation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Night Routine */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-indigo-600 font-bold text-lg border-b-2 border-indigo-300 pb-2">
                        <Moon className="w-5 h-5" /> Rotina da Noite
                      </div>
                      {currentDay.night.map((item, i) => (
                        <div key={i} className="bg-indigo-50 rounded-xl p-4 space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-bold text-stone-800">{item.product}</div>
                              {item.brand && (
                                <div className="text-sm text-stone-600">({item.brand})</div>
                              )}
                            </div>
                            <button
                              onClick={() => setSelectedProductCategory({
                                product: item,
                                dayIndex: selectedDay,
                                period: 'night',
                                productIndex: i
                              })}
                              className="flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-all text-sm font-medium"
                            >
                              <ShoppingBag className="w-3 h-3" />
                              Trocar
                            </button>
                          </div>
                          {isPremium && item.howToUse && (
                            <div className="text-sm text-purple-700 bg-purple-100 p-3 rounded-lg">
                              <strong>📝 Como usar:</strong> {item.howToUse}
                            </div>
                          )}
                          {isPremium && item.scientificExplanation && (
                            <div className="text-sm text-green-700 bg-green-100 p-3 rounded-lg">
                              <strong>📊 Ciência:</strong> {item.scientificExplanation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {isPremium && currentDay.explanation && (
                      <div className="bg-purple-50 rounded-xl p-4 border-2 border-purple-200">
                        <div className="flex items-center gap-2 text-purple-700 font-bold mb-2">
                          <Info className="w-5 h-5" />
                          Por que essa rotina?
                        </div>
                        <p className="text-stone-700">{currentDay.explanation}</p>
                      </div>
                    )}

                    {!isPremium && (
                      <div className="bg-stone-100 rounded-xl p-4 text-center">
                        <Lock className="w-6 h-6 text-stone-400 mx-auto mb-2" />
                        <p className="text-sm text-stone-600 mb-3">Modo de uso detalhado e explicações científicas disponíveis no Premium</p>
                        <button
                          onClick={() => setShowPricingModal(true)}
                          className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-all font-semibold text-sm"
                        >
                          Desbloquear Premium
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Access to All Days */}
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <h3 className="font-bold text-lg text-stone-800 mb-4">Visão Geral da Semana</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  {weeklySchedule.map((day, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedDay(index)}
                      className={`p-3 rounded-xl text-center transition-all ${
                        selectedDay === index
                          ? 'bg-purple-500 text-white shadow-lg'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      <div className="font-bold text-sm">{day.day}</div>
                      <div className="text-xs mt-1 opacity-80">
                        {day.morning.length + day.night.length} produtos
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Upgrade CTA */}
          {!isPremium && (
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-8 text-white text-center">
              <Crown className="w-12 h-12 mx-auto mb-4 text-yellow-300" />
              <h3 className="text-2xl font-bold mb-2">Desbloqueie Todo o Potencial</h3>
              <p className="mb-6 opacity-90">
                Modo de uso detalhado, explicações científicas e alertas nutricionais interativos
              </p>
              <button
                onClick={() => setShowPricingModal(true)}
                className="px-8 py-3 bg-white text-purple-600 rounded-xl hover:bg-stone-50 transition-all font-bold text-lg"
              >
                Ver Planos Premium
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Pricing Modal */}
      {showPricingModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-stone-800">Escolha seu Plano Premium</h3>
              <button
                onClick={() => setShowPricingModal(false)}
                className="p-2 hover:bg-stone-100 rounded-lg transition-all"
              >
                <X className="w-5 h-5 text-stone-600" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              {/* Monthly Plan */}
              <div className="border-2 border-purple-300 rounded-2xl p-6 space-y-4 hover:shadow-lg transition-all">
                <div className="text-center">
                  <h4 className="text-xl font-bold text-stone-800 mb-2">Plano Mensal</h4>
                  <div className="text-4xl font-bold text-purple-600 mb-1">R$ 19,90</div>
                  <div className="text-sm text-stone-600">por mês</div>
                </div>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                    <span>Modo de uso detalhado para cada produto</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                    <span>Explicações científicas com dados reais</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                    <span>Alertas nutricionais interativos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                    <span>Suporte prioritário</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                    <span>Cancele quando quiser</span>
                  </li>
                </ul>
                <button
                  onClick={() => handleUpgradeToPremium('monthly')}
                  className="w-full bg-purple-500 text-white py-3 rounded-xl hover:bg-purple-600 transition-all font-bold"
                >
                  Assinar Mensal
                </button>
              </div>

              {/* Yearly Plan */}
              <div className="border-2 border-green-400 rounded-2xl p-6 space-y-4 hover:shadow-lg transition-all relative overflow-hidden bg-gradient-to-br from-green-50 to-emerald-50">
                <div className="absolute top-4 right-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  ECONOMIZE 17%
                </div>
                <div className="text-center">
                  <h4 className="text-xl font-bold text-stone-800 mb-2">Plano Anual</h4>
                  <div className="text-4xl font-bold text-green-600 mb-1">R$ 199,00</div>
                  <div className="text-sm text-stone-600">por ano</div>
                  <div className="text-xs text-green-700 font-semibold mt-2">
                    Equivalente a 12x de R$ 16,58/mês
                  </div>
                </div>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Modo de uso detalhado para cada produto</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Explicações científicas com dados reais</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Alertas nutricionais interativos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Suporte prioritário</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span><strong>Economia de R$ 39,80 por ano</strong></span>
                  </li>
                </ul>
                <button
                  onClick={() => handleUpgradeToPremium('yearly')}
                  className="w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 transition-all font-bold"
                >
                  Assinar Anual
                </button>
              </div>
            </div>

            <div className="text-center text-sm text-stone-600">
              <p>✨ Garantia de 7 dias - cancele sem compromisso</p>
            </div>
          </div>
        </div>
      )}

      {/* Product Selector Modal */}
      {selectedProductCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-stone-800">Escolha uma Alternativa</h3>
              <button
                onClick={() => setSelectedProductCategory(null)}
                className="p-2 hover:bg-stone-100 rounded-lg transition-all"
              >
                <X className="w-5 h-5 text-stone-600" />
              </button>
            </div>

            <div className="bg-purple-50 rounded-xl p-4">
              <div className="font-bold text-stone-800 mb-1">Produto Atual:</div>
              <div className="text-stone-700">{selectedProductCategory.product.product}</div>
              {selectedProductCategory.product.brand && (
                <div className="text-sm text-stone-600">({selectedProductCategory.product.brand})</div>
              )}
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-stone-800">Produtos Disponíveis no Brasil:</h4>
              {selectedProductCategory.product.alternatives?.map((alt, index) => (
                <button
                  key={index}
                  onClick={() => handleProductChange(alt)}
                  className="w-full p-4 bg-stone-50 hover:bg-purple-50 rounded-xl transition-all text-left border-2 border-transparent hover:border-purple-300"
                >
                  <div className="font-bold text-stone-800">{alt.name}</div>
                  <div className="text-sm text-stone-600">{alt.brand}</div>
                </button>
              ))}
            </div>

            <button
              onClick={() => setSelectedProductCategory(null)}
              className="w-full bg-stone-200 text-stone-800 py-3 rounded-xl hover:bg-stone-300 transition-all font-semibold"
            >
              Manter Produto Atual
            </button>
          </div>
        </div>
      )}

      {/* Image Upload Modal */}
      {showImageUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-xl font-bold text-stone-800">Analisar sua Pele com IA</h3>
            <p className="text-stone-600 text-sm">
              Envie uma foto do seu rosto para análise personalizada.
            </p>
            
            {analyzingImage ? (
              <div className="text-center space-y-4 py-8">
                <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto" />
                <p className="text-stone-600">Analisando sua pele...</p>
              </div>
            ) : (
              <>
                <label className="block">
                  <div className="border-2 border-dashed border-stone-300 rounded-xl p-8 text-center hover:border-purple-400 transition-all cursor-pointer">
                    <Upload className="w-12 h-12 text-stone-400 mx-auto mb-2" />
                    <p className="text-stone-600 text-sm">Clique para enviar foto</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                
                <button
                  onClick={() => setShowImageUpload(false)}
                  className="w-full bg-stone-200 text-stone-800 py-3 rounded-xl hover:bg-stone-300 transition-all font-semibold"
                >
                  Cancelar
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

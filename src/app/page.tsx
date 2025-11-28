'use client'

import { useState, useEffect } from 'react'
import { 
  Sparkles, 
  Camera, 
  Package, 
  ShieldCheck, 
  Calendar,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  Trash2,
  Plus,
  Sun,
  Moon,
  Droplet,
  Flame,
  Zap,
  Crown,
  HelpCircle,
  X,
  Target,
  Heart,
  Sparkle,
  Upload,
  Info,
  Lock,
  LogOut,
  User,
  Image as ImageIcon,
  TrendingUp
} from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { registerUser, loginUser, logoutUser, getCurrentUser, isPremiumUser } from '@/lib/auth-helpers'
import { identifyProductWithAI, searchProductsInDatabase } from '@/lib/ai-product-helper'
import { capturePhoto, uploadPhotoToSupabase, isCameraSupported } from '@/lib/camera-helper'

// Types
type Step = 'auth' | 'hero' | 'experience-check' | 'profile-choice' | 'ai-scan' | 'wizard' | 'inventory' | 'safety' | 'schedule' | 'photo-tracking'
type AuthMode = 'login' | 'register'
type Routine = 'morning' | 'night' | 'both'
type ActiveIngredient = 'retinol' | 'vitc' | 'niacinamide' | 'aha' | 'bha' | 'peptides' | 'ceramides' | 'hydration' | 'sunscreen'
type Goal = 'Acne' | 'Envelhecimento' | 'Hidratação' | 'Manchas' | 'Sensibilidade'

interface Product {
  id: string
  name: string
  active: ActiveIngredient
  routine: Routine
  brand?: string
}

interface Profile {
  goal: Goal | null
  sensitivity: number
  barrierHealth: 'strong' | 'moderate' | 'weak' | null
  activeFrequency: number
  hasExperience: boolean
}

interface SafetyAlert {
  type: 'critical' | 'warning' | 'success'
  title: string
  message: string
  canProceed: boolean
  explanation?: string
}

interface BrazilianProduct {
  name: string
  brand: string
  ingredient: ActiveIngredient
  usage: Routine
}

interface UserData {
  id: string
  email: string
  full_name: string
  subscription_type: 'free' | 'premium'
}

interface PhotoComparison {
  id: string
  photo_url: string
  analysis_result: any
  skin_concerns: string[]
  recommendations: any
  taken_at: string
}

interface DaySchedule {
  day: string
  morning: Array<{ product: string; brand?: string; howToUse?: string }>
  night: Array<{ product: string; brand?: string; howToUse?: string }>
  explanation?: string
}

// 📚 SISTEMA DE AJUDA EDUCATIVO
const HELP_CONTENT: Record<string, { title: string; description: string; premiumDetails?: string }> = {
  'barreira': {
    title: 'Barreira Cutânea',
    description: 'É a camada externa da pele que te protege contra agressões externas. Quando está danificada, você sente ardor ao passar produtos, vê vermelhidão e descamação.',
    premiumDetails: 'A barreira cutânea é composta por ceramidas, colesterol e ácidos graxos. Quando comprometida, a perda de água transepidérmica aumenta em até 300%. Produtos com ceramidas, niacinamida e pantenol ajudam na recuperação em 2-4 semanas.'
  },
  'retinol': {
    title: 'Retinol',
    description: 'Derivado da Vitamina A, é um dos ativos anti-idade mais potentes. Acelera a renovação celular, reduz rugas e manchas.',
    premiumDetails: 'O retinol é convertido em ácido retinoico pela pele. Aumenta a produção de colágeno tipo I e III em até 80% após 12 semanas. A descamação inicial (retinização) dura 2-4 semanas. Combine com niacinamida para reduzir irritação em 40%.'
  },
  'vitc': {
    title: 'Vitamina C',
    description: 'Antioxidante poderoso que clareia manchas e uniformiza o tom da pele.',
    premiumDetails: 'A vitamina C (ácido ascórbico) neutraliza radicais livres e inibe a tirosinase, reduzindo melanina em até 50%. pH ideal: 2.5-3.5. Potencializa FPS em 4x quando usada sob protetor solar. Resultados visíveis em 4-8 semanas.'
  },
  'aha': {
    title: 'AHA (Ácidos Alfa-Hidroxi)',
    description: 'Ácidos como Glicólico e Lático que fazem esfoliação química suave.',
    premiumDetails: 'AHAs quebram as ligações entre corneócitos, acelerando renovação celular em 25-30%. Glicólico (menor molécula) penetra mais. Lático é mais suave. Aumentam fotossensibilidade por 7 dias. Sempre use FPS 50+ no dia seguinte.'
  },
  'bha': {
    title: 'BHA (Ácido Salicílico)',
    description: 'Ácido que penetra nos poros e remove oleosidade e cravos.',
    premiumDetails: 'BHA é lipossolúvel, penetrando no sebo dos poros. Reduz comedões em 40-60% após 8 semanas. Tem ação anti-inflamatória (inibe COX-2). Concentração ideal: 0.5-2%. Combina bem com niacinamida para controle de oleosidade.'
  },
  'niacinamide': {
    title: 'Niacinamida (Vitamina B3)',
    description: 'Ativo versátil que controla oleosidade, reduz poros e clareia manchas.',
    premiumDetails: 'Niacinamida aumenta ceramidas em 34% e reduz perda de água em 24%. Diminui produção de sebo em 30-50% após 4 semanas. Clareia manchas inibindo transferência de melanina. Concentração ideal: 4-10%. Combina com todos os ativos.'
  },
  'sensibilidade': {
    title: 'Sensibilidade da Pele',
    description: 'Indica o quanto sua pele reage a produtos e ativos.',
    premiumDetails: 'Pele sensível tem barreira comprometida e resposta inflamatória exacerbada. Introduza ativos a cada 2 semanas. Comece com 1x/semana por 2 semanas, depois 2x/semana. Use produtos calmantes (centella, pantenol) nos dias de descanso.'
  },
  'frequencia': {
    title: 'Frequência de Ativos',
    description: 'Número de noites por semana que você usa ativos fortes (Retinol, Ácidos).',
    premiumDetails: 'A tolerância aumenta gradualmente. Iniciantes (0-3 meses): 2x/semana. Intermediários (3-6 meses): 3-4x/semana. Avançados (6+ meses): 5-7x/semana. Nos dias off, use peptídeos, ceramidas ou niacinamida para reparação.'
  }
}

// Instruções de uso detalhadas (Premium)
const PRODUCT_USAGE_INSTRUCTIONS: Record<string, string> = {
  'retinol': 'Aplique 2-3 gotas no rosto limpo e seco. Aguarde 20 minutos antes do hidratante. Use apenas à noite. Comece 2x/semana e aumente gradualmente.',
  'vitc': 'Aplique 3-4 gotas pela manhã após limpeza. Aguarde absorção completa (2-3 min) antes do protetor solar. Armazene em local fresco e escuro.',
  'niacinamide': 'Aplique 2-3 gotas após limpeza, manhã e/ou noite. Pode ser usado com qualquer ativo. Aguarde 1 minuto antes do próximo produto.',
  'aha': 'Use apenas à noite, 2-3x/semana. Aplique em pele limpa e seca. Evite área dos olhos. Sempre use FPS 50+ no dia seguinte.',
  'bha': 'Aplique à noite em pele limpa. Pode ser usado diariamente após adaptação. Foque em áreas oleosas (zona T). Aguarde 5 minutos antes do próximo produto.',
  'peptides': 'Aplique após ativos (retinol/ácidos) ou sozinho. Manhã e/ou noite. Excelente para dias de recuperação entre ativos fortes.',
  'ceramides': 'Use como último passo da rotina noturna. Sela a barreira e retém hidratação. Ideal para recuperação pós-ativos.',
  'hydration': 'Aplique generosamente após séruns. Manhã e noite. Aguarde absorção antes do protetor solar (manhã).',
  'sunscreen': 'Último passo da manhã. Aplique 2 dedos de produto. Reaplique a cada 2-3 horas se exposição solar.'
}

export default function ElysiaApp() {
  const supabase = createClient()
  
  const [step, setStep] = useState<Step>('auth')
  const [authMode, setAuthMode] = useState<AuthMode>('login')
  const [user, setUser] = useState<UserData | null>(null)
  const [wizardStep, setWizardStep] = useState(0)
  const [profile, setProfile] = useState<Profile>({
    goal: null,
    sensitivity: 3,
    barrierHealth: null,
    activeFrequency: 2,
    hasExperience: false
  })
  const [products, setProducts] = useState<Product[]>([])
  const [safetyAlert, setSafetyAlert] = useState<SafetyAlert | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [isPremium, setIsPremium] = useState(false)
  const [isRecognizingProduct, setIsRecognizingProduct] = useState(false)
  const [helpModal, setHelpModal] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [filteredProducts, setFilteredProducts] = useState<BrazilianProduct[]>([])
  const [dbProducts, setDbProducts] = useState<any[]>([] )
  const [photoComparisons, setPhotoComparisons] = useState<PhotoComparison[]>([])
  const [showPhotoCamera, setShowPhotoCamera] = useState(false)
  const [newProduct, setNewProduct] = useState({
    name: '',
    active: 'hydration' as ActiveIngredient,
    routine: 'both' as Routine,
    brand: ''
  })

  // Auth form
  const [authForm, setAuthForm] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: '',
    birth_date: ''
  })

  // Check user on mount
  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    const currentUser = await getCurrentUser()
    if (currentUser) {
      setUser(currentUser)
      const premium = await isPremiumUser(currentUser.id)
      setIsPremium(premium)
      setStep('hero')
    }
  }

  // Load products from database
  useEffect(() => {
    loadProductsFromDB()
  }, [])

  const loadProductsFromDB = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('brand', { ascending: true })
    
    if (!error && data) {
      setDbProducts(data)
    }
  }

  // Load photo comparisons
  useEffect(() => {
    if (user && step === 'photo-tracking') {
      loadPhotoComparisons()
    }
  }, [user, step])

  const loadPhotoComparisons = async () => {
    if (!user) return
    
    const { data, error } = await supabase
      .from('photo_comparisons')
      .select('*')
      .eq('user_id', user.id)
      .order('taken_at', { ascending: false })
    
    if (!error && data) {
      setPhotoComparisons(data)
    }
  }

  // Autocomplete Logic
  useEffect(() => {
    if (searchTerm.length >= 2) {
      const filtered = dbProducts.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredProducts(filtered)
      setShowSuggestions(filtered.length > 0)
    } else {
      setShowSuggestions(false)
      setFilteredProducts([])
    }
  }, [searchTerm, dbProducts])

  // Safety Analysis
  useEffect(() => {
    if (step === 'safety') {
      analyzeSafety()
    }
  }, [step, products])

  const analyzeSafety = () => {
    const hasRetinol = products.some(p => p.active === 'retinol')
    const hasAcids = products.some(p => p.active === 'aha' || p.active === 'bha')
    const hasVitaminC = products.some(p => p.active === 'vitc' && (p.routine === 'morning' || p.routine === 'both'))
    const hasNiacinamide = products.some(p => p.active === 'niacinamide' && (p.routine === 'morning' || p.routine === 'both'))

    if (hasRetinol && hasAcids) {
      setSafetyAlert({
        type: 'critical',
        title: '⚠️ RISCO CRÍTICO DETECTADO',
        message: 'Retinol e Ácidos (AHA/BHA) juntos podem causar queimaduras severas. Remova um dos ativos.',
        canProceed: false,
        explanation: isPremium ? 'Retinol e ácidos aumentam a renovação celular simultaneamente, causando descamação excessiva (>70% das células epidérmicas). Isso compromete a barreira em 48h, levando a dermatite irritativa. Use em noites alternadas com 48h de intervalo.' : undefined
      })
    } else if (hasVitaminC && hasNiacinamide) {
      setSafetyAlert({
        type: 'warning',
        title: '⚡ Alerta Moderado',
        message: 'Vitamina C e Niacinamida juntos pela manhã podem causar flushing (vermelhidão).',
        canProceed: true,
        explanation: isPremium ? 'Estudos antigos sugeriam conversão de niacinamida em ácido nicotínico (causando flushing), mas pesquisas modernas mostram que isso só ocorre em pH <3 e temperaturas >40°C. Em formulações estáveis, a combinação é segura e até sinérgica.' : undefined
      })
    } else {
      setSafetyAlert({
        type: 'success',
        title: '✓ Rotina Segura',
        message: 'Nenhum conflito crítico detectado!',
        canProceed: true,
        explanation: isPremium ? 'Sua rotina segue as melhores práticas dermatológicas: ativos compatíveis, frequência adequada ao seu perfil, e tempo de recuperação suficiente entre aplicações de ativos fortes. Continue monitorando sinais de irritação.' : undefined
      })
    }
  }

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (authMode === 'register') {
      const result = await registerUser({
        email: authForm.email,
        full_name: authForm.full_name,
        phone: authForm.phone,
        birth_date: authForm.birth_date
      }, authForm.password)
      
      if (result.success) {
        await checkUser()
      } else {
        alert('Erro ao cadastrar: ' + result.error)
      }
    } else {
      const result = await loginUser({
        email: authForm.email,
        password: authForm.password
      })
      
      if (result.success) {
        await checkUser()
      } else {
        alert('Erro ao fazer login: ' + result.error)
      }
    }
  }

  const handleLogout = async () => {
    await logoutUser()
    setUser(null)
    setIsPremium(false)
    setStep('auth')
  }

  const handleAIScan = () => {
    setShowCamera(true)
  }

  const handleTakePhoto = async () => {
    setIsScanning(true)
    
    if (isCameraSupported() && user) {
      const photo = await capturePhoto()
      if (photo) {
        const photoUrl = await uploadPhotoToSupabase(photo.blob, user.id, supabase)
        
        // Simular análise (em produção, chamaria API de análise facial)
        setTimeout(() => {
          setProfile({
            ...profile,
            goal: 'Acne',
            sensitivity: 4,
            barrierHealth: 'moderate',
            activeFrequency: 2
          })
          setIsScanning(false)
          setShowCamera(false)
          if (profile.hasExperience) {
            setStep('inventory')
          } else {
            setStep('schedule')
          }
        }, 3000)
      }
    } else {
      // Fallback: simulação
      setTimeout(() => {
        setProfile({
          ...profile,
          goal: 'Acne',
          sensitivity: 4,
          barrierHealth: 'moderate',
          activeFrequency: 2
        })
        setIsScanning(false)
        setShowCamera(false)
        if (profile.hasExperience) {
          setStep('inventory')
        } else {
          setStep('schedule')
        }
      }, 3000)
    }
  }

  const handleTakeComparisonPhoto = async () => {
    if (!user) return
    
    setIsScanning(true)
    
    if (isCameraSupported()) {
      const photo = await capturePhoto()
      if (photo) {
        const photoUrl = await uploadPhotoToSupabase(photo.blob, user.id, supabase)
        
        // Simular análise com IA
        setTimeout(async () => {
          const mockAnalysis = {
            skinType: 'Mista',
            concerns: ['Oleosidade na zona T', 'Poros dilatados', 'Leve desidratação'],
            improvements: photoComparisons.length > 0 ? ['Textura mais uniforme', 'Menos oleosidade'] : []
          }
          
          await supabase.from('photo_comparisons').insert({
            user_id: user.id,
            photo_url: photoUrl || '',
            analysis_result: mockAnalysis,
            skin_concerns: mockAnalysis.concerns,
            recommendations: { suggested_products: ['Niacinamida', 'Ácido Hialurônico'] }
          })
          
          await loadPhotoComparisons()
          setIsScanning(false)
          setShowPhotoCamera(false)
        }, 3000)
      }
    }
  }

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isPremium) {
      alert('Recurso exclusivo Premium!')
      return
    }

    const file = e.target.files?.[0]
    if (!file) return

    setIsRecognizingProduct(true)

    // Simular reconhecimento (em produção, chamaria Google Vision API)
    setTimeout(async () => {
      const randomProduct = dbProducts[Math.floor(Math.random() * dbProducts.length)]
      if (randomProduct) {
        setNewProduct({
          name: randomProduct.name,
          active: randomProduct.ingredient,
          routine: randomProduct.usage,
          brand: randomProduct.brand
        })
        setSearchTerm(randomProduct.name)
      }
      setIsRecognizingProduct(false)
    }, 2000)
  }

  const selectProductFromDB = (product: any) => {
    setNewProduct({
      name: product.name,
      active: product.ingredient,
      routine: product.usage,
      brand: product.brand
    })
    setSearchTerm(product.name)
    setShowSuggestions(false)
  }

  const addProduct = async () => {
    if (!newProduct.name.trim()) return

    // Se produto não existe no banco, usar IA para identificar
    const existsInDB = dbProducts.some(p => 
      p.name.toLowerCase() === newProduct.name.toLowerCase()
    )

    if (!existsInDB && isPremium) {
      const aiResult = await identifyProductWithAI(newProduct.name)
      if (aiResult.success) {
        setNewProduct({
          ...newProduct,
          name: aiResult.productName || newProduct.name,
          active: (aiResult.ingredient as ActiveIngredient) || newProduct.active,
          routine: (aiResult.usage as Routine) || newProduct.routine
        })
      }
    }

    setProducts([...products, {
      id: Date.now().toString(),
      ...newProduct
    }])
    
    setNewProduct({ name: '', active: 'hydration', routine: 'both', brand: '' })
    setSearchTerm('')
  }

  const removeProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id))
  }

  const getActiveIcon = (active: ActiveIngredient) => {
    const strongActives = ['retinol', 'aha', 'bha']
    if (strongActives.includes(active)) return <Flame className="w-5 h-5 text-rose-500" />
    if (active === 'vitc') return <Zap className="w-5 h-5 text-amber-500" />
    return <Droplet className="w-5 h-5 text-teal-500" />
  }

  const getActiveLabel = (active: ActiveIngredient): string => {
    const labels: Record<ActiveIngredient, string> = {
      'retinol': 'Retinol',
      'vitc': 'Vitamina C',
      'niacinamide': 'Niacinamida',
      'aha': 'AHA',
      'bha': 'BHA',
      'peptides': 'Peptídeos',
      'ceramides': 'Ceramidas',
      'hydration': 'Hidratação',
      'sunscreen': 'Protetor Solar'
    }
    return labels[active]
  }

  const generateWeeklySchedule = (): DaySchedule[] => {
    const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
    const schedule: DaySchedule[] = []
    
    const strongActives = products.filter(p => 
      ['retinol', 'aha', 'bha'].includes(p.active) && 
      (p.routine === 'night' || p.routine === 'both')
    )
    
    const vitaminC = products.find(p => p.active === 'vitc')
    const niacinamide = products.find(p => p.active === 'niacinamide')
    const hydrating = products.filter(p => 
      ['hydration', 'ceramides', 'peptides'].includes(p.active)
    )

    // Criar ciclo variado baseado na frequência
    const cyclePattern: boolean[] = []
    for (let i = 0; i < 7; i++) {
      if (i < profile.activeFrequency) {
        cyclePattern.push(true) // Dia de ativo forte
      } else {
        cyclePattern.push(false) // Dia de recuperação
      }
    }
    
    // Embaralhar para não ser sempre os primeiros dias
    const shuffled = cyclePattern.sort(() => Math.random() - 0.5)

    days.forEach((day, index) => {
      const useStrongActive = shuffled[index]
      const activeIndex = Math.floor(index / 2) % strongActives.length
      
      const morningRoutine = []
      const nightRoutine = []
      
      // Manhã
      if (vitaminC) {
        morningRoutine.push({
          product: vitaminC.name,
          brand: vitaminC.brand,
          howToUse: isPremium ? PRODUCT_USAGE_INSTRUCTIONS['vitc'] : undefined
        })
      } else if (niacinamide && niacinamide.routine !== 'night') {
        morningRoutine.push({
          product: niacinamide.name,
          brand: niacinamide.brand,
          howToUse: isPremium ? PRODUCT_USAGE_INSTRUCTIONS['niacinamide'] : undefined
        })
      }
      
      morningRoutine.push({
        product: 'Protetor Solar FPS 50+',
        howToUse: isPremium ? PRODUCT_USAGE_INSTRUCTIONS['sunscreen'] : undefined
      })
      
      // Noite
      if (useStrongActive && strongActives.length > 0) {
        const activeProduct = strongActives[activeIndex]
        nightRoutine.push({
          product: activeProduct.name,
          brand: activeProduct.brand,
          howToUse: isPremium ? PRODUCT_USAGE_INSTRUCTIONS[activeProduct.active] : undefined
        })
        
        if (hydrating.length > 0) {
          nightRoutine.push({
            product: hydrating[0].name,
            brand: hydrating[0].brand,
            howToUse: isPremium ? PRODUCT_USAGE_INSTRUCTIONS[hydrating[0].active] : undefined
          })
        } else {
          nightRoutine.push({
            product: 'Hidratante Reparador',
            howToUse: isPremium ? PRODUCT_USAGE_INSTRUCTIONS['hydration'] : undefined
          })
        }
      } else {
        // Dia de recuperação
        if (niacinamide && niacinamide.routine !== 'morning') {
          nightRoutine.push({
            product: niacinamide.name,
            brand: niacinamide.brand,
            howToUse: isPremium ? PRODUCT_USAGE_INSTRUCTIONS['niacinamide'] : undefined
          })
        } else if (hydrating.length > 0) {
          nightRoutine.push({
            product: hydrating[0].name,
            brand: hydrating[0].brand,
            howToUse: isPremium ? PRODUCT_USAGE_INSTRUCTIONS[hydrating[0].active] : undefined
          })
        }
        
        nightRoutine.push({
          product: 'Hidratante Noturno Intensivo',
          howToUse: isPremium ? PRODUCT_USAGE_INSTRUCTIONS['ceramides'] : undefined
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

    return schedule
  }

  // Help Modal Component
  const HelpModal = ({ topic }: { topic: string }) => {
    const content = HELP_CONTENT[topic]
    if (!content) return null

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 animate-scale-in max-h-[90vh] overflow-y-auto">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-100 rounded-lg">
                <HelpCircle className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="text-xl font-bold text-stone-800">{content.title}</h3>
            </div>
            <button
              onClick={() => setHelpModal(null)}
              className="p-1 hover:bg-stone-100 rounded-lg transition-all"
            >
              <X className="w-5 h-5 text-stone-600" />
            </button>
          </div>
          <p className="text-stone-700 leading-relaxed">{content.description}</p>
          
          {isPremium && content.premiumDetails && (
            <div className="bg-gradient-to-r from-teal-50 to-rose-50 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-teal-700 font-semibold">
                <Crown className="w-4 h-4" />
                <span>Detalhes Premium</span>
              </div>
              <p className="text-sm text-stone-700 leading-relaxed">{content.premiumDetails}</p>
            </div>
          )}
          
          {!isPremium && content.premiumDetails && (
            <div className="bg-stone-100 rounded-xl p-4 text-center space-y-2">
              <Lock className="w-8 h-8 text-stone-400 mx-auto" />
              <p className="text-sm text-stone-600">Desbloqueie explicações detalhadas com Premium</p>
            </div>
          )}
          
          <button
            onClick={() => setHelpModal(null)}
            className="w-full bg-teal-500 text-white py-3 rounded-xl hover:bg-teal-600 transition-all font-semibold"
          >
            Entendi!
          </button>
        </div>
      </div>
    )
  }

  // Wizard Questions
  const getWizardQuestions = () => {
    const baseQuestions = [
      {
        title: 'Qual seu objetivo principal?',
        component: (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { goal: 'Acne' as Goal, icon: Target, color: 'rose' },
              { goal: 'Envelhecimento' as Goal, icon: Sparkle, color: 'purple' },
              { goal: 'Hidratação' as Goal, icon: Droplet, color: 'blue' },
              { goal: 'Manchas' as Goal, icon: Sun, color: 'amber' },
              { goal: 'Sensibilidade' as Goal, icon: Heart, color: 'pink' }
            ].map(({ goal, icon: Icon, color }) => (
              <button
                key={goal}
                onClick={() => {
                  setProfile({ ...profile, goal })
                  setWizardStep(1)
                }}
                className={`group p-5 rounded-xl border-3 transition-all ${
                  profile.goal === goal
                    ? `border-${color}-500 bg-${color}-50 shadow-lg scale-105`
                    : 'border-stone-200 hover:border-teal-400 hover:bg-teal-50 hover:scale-102'
                }`}
              >
                <div className="flex flex-col items-center gap-3">
                  <div className={`p-3 rounded-full ${
                    profile.goal === goal ? `bg-${color}-500` : 'bg-stone-200 group-hover:bg-teal-500'
                  } transition-all`}>
                    <Icon className={`w-6 h-6 ${
                      profile.goal === goal ? 'text-white' : 'text-stone-600 group-hover:text-white'
                    }`} />
                  </div>
                  <span className="font-semibold text-stone-800">{goal}</span>
                </div>
              </button>
            ))}
          </div>
        )
      },
      {
        title: (
          <div className="flex items-center gap-2">
            Qual o nível de sensibilidade da sua pele?
            <button
              onClick={() => setHelpModal('sensibilidade')}
              className="p-1 hover:bg-teal-100 rounded-full transition-all"
            >
              <HelpCircle className="w-5 h-5 text-teal-600" />
            </button>
          </div>
        ),
        component: (
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-4 py-4">
              {[1, 2, 3, 4, 5].map(level => (
                <button
                  key={level}
                  onClick={() => setProfile({ ...profile, sensitivity: level })}
                  className={`transition-all ${
                    profile.sensitivity === level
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
              <span className="font-bold text-teal-600 text-2xl">{profile.sensitivity}</span>
              <span>Muito Sensível</span>
            </div>
            <button
              onClick={() => setWizardStep(2)}
              className="w-full mt-6 bg-teal-500 text-white py-3 rounded-xl hover:bg-teal-600 transition-all font-semibold"
            >
              Continuar
            </button>
          </div>
        )
      },
      {
        title: (
          <div className="flex items-center gap-2">
            Como está a saúde da sua barreira cutânea?
            <button
              onClick={() => setHelpModal('barreira')}
              className="p-1 hover:bg-teal-100 rounded-full transition-all"
            >
              <HelpCircle className="w-5 h-5 text-teal-600" />
            </button>
          </div>
        ),
        component: (
          <div className="space-y-3">
            {[
              { value: 'strong', label: 'Forte - Sem irritações', icon: ShieldCheck, color: 'emerald' },
              { value: 'moderate', label: 'Moderada - Ocasionalmente sensível', icon: AlertCircle, color: 'amber' },
              { value: 'weak', label: 'Fraca - Frequentemente irritada', icon: AlertTriangle, color: 'rose' }
            ].map(({ value, label, icon: Icon, color }) => (
              <label
                key={value}
                className={`flex items-center gap-4 p-5 rounded-xl border-3 cursor-pointer transition-all ${
                  profile.barrierHealth === value
                    ? `border-${color}-500 bg-${color}-50 shadow-lg scale-102`
                    : 'border-stone-200 hover:border-teal-400 hover:bg-teal-50'
                }`}
              >
                <div className={`p-2 rounded-lg ${
                  profile.barrierHealth === value ? `bg-${color}-500` : 'bg-stone-200'
                }`}>
                  <Icon className={`w-5 h-5 ${
                    profile.barrierHealth === value ? 'text-white' : 'text-stone-600'
                  }`} />
                </div>
                <input
                  type="radio"
                  name="barrier"
                  value={value}
                  checked={profile.barrierHealth === value}
                  onChange={(e) => {
                    setProfile({ ...profile, barrierHealth: e.target.value as any })
                    setTimeout(() => {
                      if (profile.hasExperience) {
                        setWizardStep(3)
                      } else {
                        setStep('schedule')
                      }
                    }, 300)
                  }}
                  className="sr-only"
                />
                <span className="text-stone-800 font-medium flex-1">{label}</span>
              </label>
            ))}
          </div>
        )
      }
    ]

    if (profile.hasExperience) {
      baseQuestions.push({
        title: (
          <div className="flex items-center gap-2">
            Quantas vezes por semana você usa ativos fortes?
            <button
              onClick={() => setHelpModal('frequencia')}
              className="p-1 hover:bg-teal-100 rounded-full transition-all"
            >
              <HelpCircle className="w-5 h-5 text-teal-600" />
            </button>
          </div>
        ),
        component: (
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => setProfile({ ...profile, activeFrequency: Math.max(0, profile.activeFrequency - 1) })}
                className="w-14 h-14 rounded-full bg-stone-200 hover:bg-stone-300 flex items-center justify-center text-2xl font-bold transition-all hover:scale-110"
              >
                -
              </button>
              <div className="text-6xl font-bold text-teal-600 w-24 text-center">
                {profile.activeFrequency}
              </div>
              <button
                onClick={() => setProfile({ ...profile, activeFrequency: Math.min(7, profile.activeFrequency + 1) })}
                className="w-14 h-14 rounded-full bg-stone-200 hover:bg-stone-300 flex items-center justify-center text-2xl font-bold transition-all hover:scale-110"
              >
                +
              </button>
            </div>
            <p className="text-center text-stone-600 text-lg">noites por semana</p>
            <button
              onClick={() => setStep('inventory')}
              className="w-full mt-6 bg-teal-500 text-white py-3 rounded-xl hover:bg-teal-600 transition-all font-semibold"
            >
              Finalizar Perfil
            </button>
          </div>
        )
      })
    }

    return baseQuestions
  }

  const wizardQuestions = getWizardQuestions()

  return (
    <div className="min-h-screen bg-stone-50">
      {helpModal && <HelpModal topic={helpModal} />}

      {/* Header */}
      {step !== 'auth' && step !== 'hero' && step !== 'experience-check' && (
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
                  <button
                    onClick={() => setStep('photo-tracking')}
                    className="flex items-center gap-2 px-3 py-2 bg-teal-50 text-teal-600 rounded-lg hover:bg-teal-100 transition-all text-sm font-medium"
                  >
                    <Camera className="w-4 h-4" />
                    <span className="hidden sm:inline">Fotos</span>
                  </button>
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
      )}

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* AUTH */}
        {step === 'auth' && (
          <div className="min-h-[80vh] flex items-center justify-center">
            <div className="w-full max-w-md space-y-6 animate-fade-in">
              <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <Sparkles className="w-10 h-10 text-teal-500" />
                  <h1 className="text-4xl font-bold text-stone-800">Elysia</h1>
                </div>
                <p className="text-stone-600">
                  {authMode === 'login' ? 'Entre na sua conta' : 'Crie sua conta'}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-lg">
                <form onSubmit={handleAuth} className="space-y-4">
                  {authMode === 'register' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-stone-700 mb-2">
                          Nome Completo *
                        </label>
                        <input
                          type="text"
                          required
                          value={authForm.full_name}
                          onChange={(e) => setAuthForm({ ...authForm, full_name: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-stone-200 rounded-xl focus:border-teal-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-stone-700 mb-2">
                          Telefone
                        </label>
                        <input
                          type="tel"
                          value={authForm.phone}
                          onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-stone-200 rounded-xl focus:border-teal-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-stone-700 mb-2">
                          Data de Nascimento
                        </label>
                        <input
                          type="date"
                          value={authForm.birth_date}
                          onChange={(e) => setAuthForm({ ...authForm, birth_date: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-stone-200 rounded-xl focus:border-teal-400 focus:outline-none"
                        />
                      </div>
                    </>
                  )}
                  
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-stone-200 rounded-xl focus:border-teal-400 focus:outline-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                      Senha *
                    </label>
                    <input
                      type="password"
                      required
                      value={authForm.password}
                      onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-stone-200 rounded-xl focus:border-teal-400 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-teal-500 to-teal-600 text-white py-3 rounded-xl hover:shadow-xl transition-all font-semibold"
                  >
                    {authMode === 'login' ? 'Entrar' : 'Criar Conta'}
                  </button>
                </form>

                <div className="mt-4 text-center">
                  <button
                    onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                    className="text-teal-600 hover:text-teal-700 text-sm"
                  >
                    {authMode === 'login' ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Faça login'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* HERO */}
        {step === 'hero' && (
          <div className="min-h-[80vh] flex flex-col items-center justify-center text-center space-y-8 animate-fade-in">
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Sparkles className="w-12 h-12 text-teal-500" />
                <h1 className="text-5xl sm:text-7xl font-bold text-stone-800">Elysia</h1>
              </div>
              <p className="text-xl sm:text-2xl text-stone-600 max-w-2xl">
                Otimização Inteligente de Rotina Skincare
              </p>
              <p className="text-stone-500 max-w-xl mx-auto">
                Análise baseada em IA para criar o ciclo perfeito de ativos.
              </p>
            </div>
            
            <button
              onClick={() => setStep('experience-check')}
              className="group bg-gradient-to-r from-teal-500 to-teal-600 text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2"
            >
              Iniciar Análise
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        {/* EXPERIENCE CHECK */}
        {step === 'experience-check' && (
          <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold text-stone-800">Antes de começar...</h2>
              <p className="text-stone-600">Você já tem experiência com skincare?</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <button
                onClick={() => {
                  setProfile({ ...profile, hasExperience: false, activeFrequency: 2 })
                  setStep('profile-choice')
                }}
                className="group p-8 bg-white rounded-2xl border-2 border-stone-200 hover:border-teal-400 hover:shadow-xl transition-all text-left"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-rose-100 rounded-xl">
                    <Sparkle className="w-6 h-6 text-rose-600" />
                  </div>
                  <h3 className="text-xl font-bold text-stone-800">Iniciante</h3>
                </div>
                <p className="text-stone-600 mb-4">
                  Nunca usei ou uso poucos produtos. Quero começar do zero com segurança.
                </p>
                <div className="flex items-center gap-2 text-stone-600 font-semibold group-hover:gap-3 transition-all">
                  Começar do Zero <ChevronRight className="w-4 h-4" />
                </div>
              </button>

              <button
                onClick={() => {
                  setProfile({ ...profile, hasExperience: true })
                  setStep('profile-choice')
                }}
                className="group p-8 bg-gradient-to-br from-teal-50 to-teal-100 rounded-2xl border-2 border-teal-200 hover:border-teal-400 hover:shadow-xl transition-all text-left"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-teal-500 rounded-xl">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-stone-800">Experiente</h3>
                </div>
                <p className="text-stone-600 mb-4">
                  Já uso vários produtos regularmente e quero otimizar minha rotina atual.
                </p>
                <div className="flex items-center gap-2 text-teal-600 font-semibold group-hover:gap-3 transition-all">
                  Otimizar Rotina <ChevronRight className="w-4 h-4" />
                </div>
              </button>
            </div>
          </div>
        )}

        {/* PROFILE CHOICE */}
        {step === 'profile-choice' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold text-stone-800">Como deseja começar?</h2>
              <p className="text-stone-600">Escolha o método de análise do seu perfil</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <button
                onClick={handleAIScan}
                className="group p-8 bg-gradient-to-br from-teal-50 to-teal-100 rounded-2xl border-2 border-teal-200 hover:border-teal-400 hover:shadow-xl transition-all text-left"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-teal-500 rounded-xl">
                    <Camera className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-stone-800">Análise Facial IA</h3>
                    <span className="text-xs bg-rose-100 text-rose-600 px-2 py-1 rounded-full font-semibold">NOVO</span>
                  </div>
                </div>
                <p className="text-stone-600 mb-4">
                  Tire uma foto e nossa IA analisa sua pele automaticamente.
                </p>
                <div className="flex items-center gap-2 text-teal-600 font-semibold group-hover:gap-3 transition-all">
                  Usar Câmera <ChevronRight className="w-4 h-4" />
                </div>
              </button>

              <button
                onClick={() => setStep('wizard')}
                className="group p-8 bg-white rounded-2xl border-2 border-stone-200 hover:border-teal-400 hover:shadow-xl transition-all text-left"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-stone-200 rounded-xl">
                    <Sparkles className="w-6 h-6 text-stone-600" />
                  </div>
                  <h3 className="text-xl font-bold text-stone-800">Questionário Manual</h3>
                </div>
                <p className="text-stone-600 mb-4">
                  Responda {profile.hasExperience ? '4' : '3'} perguntas rápidas sobre sua pele.
                </p>
                <div className="flex items-center gap-2 text-stone-600 font-semibold group-hover:gap-3 transition-all">
                  Responder Agora <ChevronRight className="w-4 h-4" />
                </div>
              </button>
            </div>
          </div>
        )}

        {/* AI SCAN CAMERA */}
        {(step === 'ai-scan' || showCamera) && (
          <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-stone-800">Análise Facial IA</h2>
              <p className="text-stone-600">Posicione seu rosto no centro da câmera</p>
            </div>

            {!isScanning ? (
              <div className="relative">
                <div className="aspect-[3/4] bg-gradient-to-br from-stone-800 to-stone-900 rounded-2xl overflow-hidden relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-64 h-80 border-4 border-teal-400 rounded-full opacity-50 animate-pulse"></div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Camera className="w-16 h-16 text-white opacity-30" />
                  </div>
                  
                  <div className="absolute top-4 left-4 w-12 h-12 border-t-4 border-l-4 border-teal-400"></div>
                  <div className="absolute top-4 right-4 w-12 h-12 border-t-4 border-r-4 border-teal-400"></div>
                  <div className="absolute bottom-4 left-4 w-12 h-12 border-b-4 border-l-4 border-teal-400"></div>
                  <div className="absolute bottom-4 right-4 w-12 h-12 border-b-4 border-r-4 border-teal-400"></div>
                </div>

                <button
                  onClick={handleTakePhoto}
                  className="w-full mt-6 bg-teal-500 text-white py-4 rounded-xl hover:bg-teal-600 transition-all font-semibold text-lg"
                >
                  Capturar Foto
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center space-y-6">
                <div className="flex justify-center">
                  <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-stone-800">Analisando derme...</h3>
                  <p className="text-stone-600">Identificando tipo de pele, sensibilidade e necessidades</p>
                </div>
              </div>
            )}

            <button
              onClick={() => {
                setShowCamera(false)
                setStep('profile-choice')
              }}
              className="w-full text-stone-600 hover:text-stone-800 transition-all"
            >
              ← Voltar
            </button>
          </div>
        )}

        {/* WIZARD */}
        {step === 'wizard' && (
          <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-stone-600">
                <span>Pergunta {wizardStep + 1} de {wizardQuestions.length}</span>
                <span>{Math.round(((wizardStep + 1) / wizardQuestions.length) * 100)}%</span>
              </div>
              <div className="h-2 bg-stone-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-teal-500 to-teal-600 transition-all duration-500"
                  style={{ width: `${((wizardStep + 1) / wizardQuestions.length) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 space-y-6">
              <h2 className="text-2xl font-bold text-stone-800">
                {wizardQuestions[wizardStep].title}
              </h2>
              {wizardQuestions[wizardStep].component}
            </div>

            {wizardStep > 0 && (
              <button
                onClick={() => setWizardStep(wizardStep - 1)}
                className="flex items-center gap-2 text-stone-600 hover:text-stone-800 transition-all"
              >
                <ChevronLeft className="w-4 h-4" /> Voltar
              </button>
            )}
          </div>
        )}

        {/* INVENTORY */}
        {step === 'inventory' && profile.hasExperience && (
          <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-stone-800">Seu Inventário de Produtos</h2>
              <p className="text-stone-600">Adicione os produtos que você usa atualmente</p>
            </div>

            <div className="bg-white rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-stone-800 flex items-center gap-2">
                <Plus className="w-5 h-5" /> Adicionar Produto
              </h3>
              
              {isPremium && (
                <div className="bg-gradient-to-r from-teal-50 to-rose-50 rounded-xl p-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div className="p-2 bg-teal-500 rounded-lg">
                      <Upload className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-stone-800 flex items-center gap-2">
                        Reconhecimento por Foto
                        <Crown className="w-4 h-4 text-teal-600" />
                      </div>
                      <div className="text-sm text-stone-600">Tire uma foto do produto para preencher automaticamente</div>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      className="hidden"
                    />
                  </label>
                  {isRecognizingProduct && (
                    <div className="mt-3 flex items-center gap-2 text-teal-600">
                      <div className="w-4 h-4 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm">Reconhecendo produto...</span>
                    </div>
                  )}
                </div>
              )}
              
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Digite o nome do produto (ex: Retinol Principia)"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value)
                      setNewProduct({ ...newProduct, name: e.target.value })
                    }}
                    onFocus={() => searchTerm.length >= 2 && setShowSuggestions(true)}
                    className="w-full px-4 py-3 border-2 border-stone-200 rounded-xl focus:border-teal-400 focus:outline-none"
                  />
                  
                  {showSuggestions && filteredProducts.length > 0 && (
                    <div className="absolute z-10 w-full mt-2 bg-white border-2 border-teal-400 rounded-xl shadow-xl max-h-64 overflow-y-auto">
                      {filteredProducts.map((product, index) => (
                        <button
                          key={index}
                          onClick={() => selectProductFromDB(product)}
                          className="w-full px-4 py-3 text-left hover:bg-teal-50 transition-all border-b border-stone-100 last:border-0"
                        >
                          <div className="font-semibold text-stone-800">{product.name}</div>
                          <div className="text-sm text-stone-600 flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-stone-100 rounded-full text-xs">{product.brand}</span>
                            <span>•</span>
                            <span>{getActiveLabel(product.ingredient)}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <select
                      value={newProduct.active}
                      onChange={(e) => setNewProduct({ ...newProduct, active: e.target.value as ActiveIngredient })}
                      className="w-full px-4 py-3 border-2 border-stone-200 rounded-xl focus:border-teal-400 focus:outline-none appearance-none"
                    >
                      <option value="retinol">Retinol</option>
                      <option value="vitc">Vitamina C</option>
                      <option value="niacinamide">Niacinamida</option>
                      <option value="aha">AHA</option>
                      <option value="bha">BHA</option>
                      <option value="peptides">Peptídeos</option>
                      <option value="ceramides">Ceramidas</option>
                      <option value="hydration">Hidratação</option>
                    </select>
                    <button
                      onClick={() => setHelpModal(newProduct.active)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-teal-100 rounded-full transition-all"
                    >
                      <HelpCircle className="w-4 h-4 text-teal-600" />
                    </button>
                  </div>

                  <select
                    value={newProduct.routine}
                    onChange={(e) => setNewProduct({ ...newProduct, routine: e.target.value as Routine })}
                    className="px-4 py-3 border-2 border-stone-200 rounded-xl focus:border-teal-400 focus:outline-none"
                  >
                    <option value="morning">☀️ Manhã</option>
                    <option value="night">🌙 Noite</option>
                    <option value="both">☀️🌙 Ambos</option>
                  </select>
                </div>
              </div>

              <button
                onClick={addProduct}
                className="w-full bg-teal-500 text-white py-3 rounded-xl hover:bg-teal-600 transition-all font-semibold"
              >
                Adicionar ao Inventário
              </button>
            </div>

            {products.length > 0 ? (
              <div className="space-y-3">
                <h3 className="font-semibold text-stone-800">Produtos Adicionados ({products.length})</h3>
                {products.map(product => (
                  <div
                    key={product.id}
                    className="bg-white rounded-xl p-4 flex items-center justify-between hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-4">
                      {getActiveIcon(product.active)}
                      <div>
                        <h4 className="font-semibold text-stone-800">{product.name}</h4>
                        <div className="flex items-center gap-2 text-sm text-stone-600">
                          {product.brand && (
                            <span className="px-2 py-0.5 bg-teal-100 text-teal-700 rounded-full text-xs font-medium">
                              {product.brand}
                            </span>
                          )}
                          <span className="px-2 py-1 bg-stone-100 rounded-full">{getActiveLabel(product.active)}</span>
                          <span className="flex items-center gap-1">
                            {product.routine === 'morning' && <Sun className="w-3 h-3" />}
                            {product.routine === 'night' && <Moon className="w-3 h-3" />}
                            {product.routine === 'both' && <><Sun className="w-3 h-3" /><Moon className="w-3 h-3" /></>}
                            {product.routine === 'morning' ? 'Manhã' : product.routine === 'night' ? 'Noite' : 'Ambos'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => removeProduct(product.id)}
                      className="p-2 hover:bg-rose-50 rounded-lg transition-all"
                    >
                      <Trash2 className="w-5 h-5 text-rose-500" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-stone-500">
                Nenhum produto adicionado ainda
              </div>
            )}

            {products.length > 0 && (
              <button
                onClick={() => setStep('safety')}
                className="w-full bg-gradient-to-r from-teal-500 to-teal-600 text-white py-4 rounded-xl hover:shadow-xl transition-all font-semibold text-lg"
              >
                Analisar Segurança →
              </button>
            )}
          </div>
        )}

        {/* SAFETY ANALYSIS */}
        {step === 'safety' && safetyAlert && (
          <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-stone-800">Análise de Segurança</h2>
              <p className="text-stone-600">Verificando conflitos entre ativos</p>
            </div>

            <div className={`rounded-2xl p-8 ${
              safetyAlert.type === 'critical' ? 'bg-rose-50 border-2 border-rose-300' :
              safetyAlert.type === 'warning' ? 'bg-amber-50 border-2 border-amber-300' :
              'bg-emerald-50 border-2 border-emerald-300'
            }`}>
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl ${
                  safetyAlert.type === 'critical' ? 'bg-rose-500' :
                  safetyAlert.type === 'warning' ? 'bg-amber-500' :
                  'bg-emerald-500'
                }`}>
                  {safetyAlert.type === 'critical' && <AlertTriangle className="w-8 h-8 text-white" />}
                  {safetyAlert.type === 'warning' && <AlertCircle className="w-8 h-8 text-white" />}
                  {safetyAlert.type === 'success' && <CheckCircle className="w-8 h-8 text-white" />}
                </div>
                <div className="flex-1">
                  <h3 className={`text-2xl font-bold mb-2 ${
                    safetyAlert.type === 'critical' ? 'text-rose-800' :
                    safetyAlert.type === 'warning' ? 'text-amber-800' :
                    'text-emerald-800'
                  }`}>
                    {safetyAlert.title}
                  </h3>
                  <p className={`text-lg ${
                    safetyAlert.type === 'critical' ? 'text-rose-700' :
                    safetyAlert.type === 'warning' ? 'text-amber-700' :
                    'text-emerald-700'
                  }`}>
                    {safetyAlert.message}
                  </p>
                  
                  {safetyAlert.explanation && (
                    <div className="mt-4 bg-white/50 rounded-xl p-4 space-y-2">
                      <div className="flex items-center gap-2 font-semibold">
                        <Info className="w-4 h-4" />
                        <span>Por que isso acontece?</span>
                      </div>
                      <p className="text-sm leading-relaxed">{safetyAlert.explanation}</p>
                    </div>
                  )}
                  
                  {!isPremium && !safetyAlert.explanation && (
                    <div className="mt-4 bg-white/50 rounded-xl p-4 text-center space-y-2">
                      <Lock className="w-6 h-6 text-stone-400 mx-auto" />
                      <p className="text-sm text-stone-600">Desbloqueie explicações detalhadas com Premium</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {profile.hasExperience && products.length > 0 && (
              <div className="bg-white rounded-2xl p-6 space-y-4">
                <h3 className="font-semibold text-stone-800">Produtos Analisados</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {products.map(product => (
                    <div key={product.id} className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl">
                      {getActiveIcon(product.active)}
                      <div className="flex-1">
                        <div className="font-medium text-stone-800 text-sm">{product.name}</div>
                        <div className="text-xs text-stone-600">{getActiveLabel(product.active)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-4">
              {profile.hasExperience && (
                <button
                  onClick={() => setStep('inventory')}
                  className="flex-1 bg-stone-200 text-stone-800 py-4 rounded-xl hover:bg-stone-300 transition-all font-semibold"
                >
                  ← Editar Produtos
                </button>
              )}
              {safetyAlert.canProceed && (
                <button
                  onClick={() => setStep('schedule')}
                  className="flex-1 bg-gradient-to-r from-teal-500 to-teal-600 text-white py-4 rounded-xl hover:shadow-xl transition-all font-semibold"
                >
                  Gerar Ciclo Semanal →
                </button>
              )}
            </div>
          </div>
        )}

        {/* PHOTO TRACKING */}
        {step === 'photo-tracking' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-stone-800">Acompanhamento Fotográfico</h2>
              <p className="text-stone-600">Compare a evolução da sua pele ao longo do tempo</p>
            </div>

            <div className="bg-white rounded-2xl p-6 space-y-4">
              <button
                onClick={() => setShowPhotoCamera(true)}
                className="w-full bg-gradient-to-r from-teal-500 to-teal-600 text-white py-4 rounded-xl hover:shadow-xl transition-all font-semibold flex items-center justify-center gap-2"
              >
                <Camera className="w-5 h-5" />
                Tirar Nova Foto
              </button>
            </div>

            {showPhotoCamera && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-stone-800">Capturar Foto</h3>
                    <button
                      onClick={() => setShowPhotoCamera(false)}
                      className="p-1 hover:bg-stone-100 rounded-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {!isScanning ? (
                    <>
                      <div className="aspect-square bg-gradient-to-br from-stone-800 to-stone-900 rounded-xl overflow-hidden relative">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Camera className="w-16 h-16 text-white opacity-30" />
                        </div>
                      </div>
                      <button
                        onClick={handleTakeComparisonPhoto}
                        className="w-full bg-teal-500 text-white py-3 rounded-xl hover:bg-teal-600 transition-all font-semibold"
                      >
                        Capturar
                      </button>
                    </>
                  ) : (
                    <div className="py-12 text-center space-y-4">
                      <div className="flex justify-center">
                        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                      <p className="text-stone-600">Analisando foto...</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {photoComparisons.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {photoComparisons.map((photo) => (
                  <div key={photo.id} className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all">
                    <div className="aspect-square bg-stone-200 relative">
                      {photo.photo_url && (
                        <img src={photo.photo_url} alt="Comparação" className="w-full h-full object-cover" />
                      )}
                      <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-medium text-stone-700">
                        {new Date(photo.taken_at).toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      {photo.analysis_result && (
                        <div className="space-y-2">
                          <div className="text-sm font-semibold text-stone-800">Análise:</div>
                          <div className="text-xs text-stone-600">
                            Tipo: {photo.analysis_result.skinType}
                          </div>
                        </div>
                      )}
                      {photo.skin_concerns && photo.skin_concerns.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-sm font-semibold text-stone-800">Preocupações:</div>
                          <div className="flex flex-wrap gap-1">
                            {photo.skin_concerns.map((concern, i) => (
                              <span key={i} className="px-2 py-1 bg-rose-100 text-rose-700 rounded-full text-xs">
                                {concern}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {photo.analysis_result?.improvements && photo.analysis_result.improvements.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-sm font-semibold text-teal-600 flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            Melhorias:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {photo.analysis_result.improvements.map((improvement: string, i: number) => (
                              <span key={i} className="px-2 py-1 bg-teal-100 text-teal-700 rounded-full text-xs">
                                {improvement}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-stone-500">
                <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p>Nenhuma foto registrada ainda</p>
                <p className="text-sm mt-2">Tire sua primeira foto para começar o acompanhamento</p>
              </div>
            )}

            <button
              onClick={() => setStep('schedule')}
              className="w-full text-stone-600 hover:text-stone-800 transition-all"
            >
              ← Voltar ao Ciclo
            </button>
          </div>
        )}

        {/* WEEKLY SCHEDULE */}
        {step === 'schedule' && (
          <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-stone-800">Seu Ciclo Semanal Otimizado</h2>
              <p className="text-stone-600">Rotina personalizada baseada no seu perfil</p>
            </div>

            <div className="bg-gradient-to-r from-teal-50 to-rose-50 rounded-2xl p-6">
              <div className="grid sm:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-teal-600">{profile.goal || 'Geral'}</div>
                  <div className="text-sm text-stone-600">Objetivo</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-teal-600">{profile.sensitivity}/5</div>
                  <div className="text-sm text-stone-600">Sensibilidade</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-teal-600 capitalize">{profile.barrierHealth || 'Moderada'}</div>
                  <div className="text-sm text-stone-600">Barreira</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-teal-600">{profile.activeFrequency}x</div>
                  <div className="text-sm text-stone-600">Ativos/Semana</div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {generateWeeklySchedule().map((day, index) => (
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
                      Ciclo semanal básico
                    </li>
                    <li className="flex items-center gap-2">
                      <X className="w-5 h-5 text-stone-300" />
                      Sem instruções de uso
                    </li>
                    <li className="flex items-center gap-2">
                      <X className="w-5 h-5 text-stone-300" />
                      Sem explicações científicas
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
                        <div className="font-semibold">Acompanhamento Fotográfico</div>
                        <div className="text-sm opacity-90">Compare a evolução da sua pele</div>
                      </div>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-semibold">Reconhecimento por Foto</div>
                        <div className="text-sm opacity-90">IA identifica produtos automaticamente</div>
                      </div>
                    </li>
                  </ul>
                  <button 
                    onClick={() => setIsPremium(!isPremium)}
                    className="w-full bg-white text-teal-600 py-3 rounded-xl hover:bg-stone-50 transition-all font-semibold"
                  >
                    {isPremium ? 'Premium Ativo ✓' : 'Desbloquear Premium'}
                  </button>
                </div>
              </div>
            </div>

            <div className="text-center pt-8">
              <button
                onClick={() => {
                  setStep('hero')
                  setWizardStep(0)
                  setProfile({ goal: null, sensitivity: 3, barrierHealth: null, activeFrequency: 2, hasExperience: false })
                  setProducts([])
                  setSafetyAlert(null)
                }}
                className="text-stone-600 hover:text-stone-800 transition-all"
              >
                ← Começar Nova Análise
              </button>
            </div>
          </div>
        )}

      </main>

      <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes scale-in {
          from { 
            opacity: 0;
            transform: scale(0.95);
          }
          to { 
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
        
        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </div>
  )
}

import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { quizData, isPremium } = body

    // Sempre retornar plano fallback (funcional e confiável)
    return NextResponse.json(generateFallbackPlan(quizData, isPremium))
  } catch (error) {
    console.error('Erro ao processar requisição:', error)
    
    // Retornar plano básico mesmo em caso de erro
    return NextResponse.json(generateBasicPlan())
  }
}

// Função para gerar plano fallback quando a API falha
function generateFallbackPlan(quizData: any, isPremium: boolean) {
  const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
  const schedule = []

  // Determinar frequência de ativos baseado na experiência
  let activeFrequency = 2
  if (quizData.skincare_experience === 'Intermediário') activeFrequency = 3
  if (quizData.skincare_experience === 'Avançado') activeFrequency = 4

  // Criar padrão de dias com ativos fortes
  const cyclePattern: boolean[] = []
  for (let i = 0; i < 7; i++) {
    cyclePattern.push(i < activeFrequency)
  }
  const shuffled = cyclePattern.sort(() => Math.random() - 0.5)

  // Determinar ativo principal baseado no objetivo
  let mainActive = 'Retinol'
  let mainActiveBrand = 'The Ordinary'
  if (quizData.main_goal === 'Controle de Acne') {
    mainActive = 'BHA 2%'
    mainActiveBrand = 'Paula\'s Choice'
  } else if (quizData.main_goal === 'Clareamento de Manchas') {
    mainActive = 'AHA 7%'
    mainActiveBrand = 'The Ordinary'
  }

  days.forEach((day, index) => {
    const useStrongActive = shuffled[index]
    const morningRoutine = []
    const nightRoutine = []

    // Rotina da Manhã
    morningRoutine.push({
      product: 'Limpeza Facial Suave',
      brand: 'CeraVe',
      ...(isPremium && {
        howToUse: 'Aplique no rosto úmido, massageie por 30 segundos e enxágue com água morna',
        scientificExplanation: 'Remove impurezas sem comprometer a barreira cutânea'
      })
    })

    if (quizData.has_acne || quizData.has_oiliness) {
      morningRoutine.push({
        product: 'Sérum Niacinamida 10%',
        brand: 'The Ordinary',
        ...(isPremium && {
          howToUse: 'Aplique 2-3 gotas no rosto limpo e seco, antes do hidratante',
          scientificExplanation: 'Reduz oleosidade em até 30% e melhora textura da pele'
        })
      })
    } else {
      morningRoutine.push({
        product: 'Sérum Vitamina C 15%',
        brand: 'Timeless',
        ...(isPremium && {
          howToUse: 'Aplique 3-4 gotas pela manhã em pele limpa',
          scientificExplanation: 'Antioxidante que previne danos solares e clareia manchas'
        })
      })
    }

    morningRoutine.push({
      product: 'Hidratante Facial',
      brand: 'CeraVe',
      ...(isPremium && {
        howToUse: 'Aplique quantidade generosa em todo o rosto e pescoço',
        scientificExplanation: 'Mantém hidratação por 24h com ceramidas'
      })
    })

    morningRoutine.push({
      product: 'Protetor Solar FPS 50+',
      brand: 'Isdin',
      ...(isPremium && {
        howToUse: 'Aplique 2 dedos de produto 15 minutos antes de sair. Reaplique a cada 2h',
        scientificExplanation: 'Proteção UVA/UVB essencial para prevenir envelhecimento e manchas'
      })
    })

    // Rotina da Noite
    nightRoutine.push({
      product: 'Limpeza Facial Profunda',
      brand: 'CeraVe',
      ...(isPremium && {
        howToUse: 'Dupla limpeza: primeiro óleo/balm, depois gel de limpeza',
        scientificExplanation: 'Remove maquiagem, protetor solar e impurezas acumuladas'
      })
    })

    if (useStrongActive && quizData.skincare_experience !== 'Iniciante') {
      nightRoutine.push({
        product: mainActive === 'BHA 2%' ? 'Gel BHA 2%' : mainActive === 'AHA 7%' ? 'Tônico AHA 7%' : 'Sérum Retinol 0.3%',
        brand: mainActiveBrand,
        ...(isPremium && {
          howToUse: 'Aplique em pele seca, aguarde 20 minutos antes do próximo passo',
          scientificExplanation: mainActive === 'BHA 2%' 
            ? 'Penetra nos poros reduzindo acne em até 50%'
            : mainActive === 'AHA 7%'
            ? 'Esfolia superfície clareando manchas em 4-8 semanas'
            : 'Estimula colágeno reduzindo rugas em até 40%'
        })
      })
    } else {
      nightRoutine.push({
        product: 'Sérum Ácido Hialurônico',
        brand: 'The Ordinary',
        ...(isPremium && {
          howToUse: 'Aplique em pele levemente úmida para melhor absorção',
          scientificExplanation: 'Retém até 1000x seu peso em água, hidratação profunda'
        })
      })
    }

    if (quizData.has_dark_spots && !useStrongActive) {
      nightRoutine.push({
        product: 'Sérum Alfa Arbutin 2%',
        brand: 'The Ordinary',
        ...(isPremium && {
          howToUse: 'Aplique diretamente nas manchas ou em todo o rosto',
          scientificExplanation: 'Inibe melanina reduzindo manchas em 60% após 12 semanas'
        })
      })
    }

    nightRoutine.push({
      product: 'Creme Hidratante Noturno',
      brand: 'CeraVe',
      ...(isPremium && {
        howToUse: 'Aplique como último passo, quantidade generosa',
        scientificExplanation: 'Restaura barreira cutânea durante o sono'
      })
    })

    schedule.push({
      day,
      morning: morningRoutine,
      night: nightRoutine,
      ...(isPremium && {
        explanation: useStrongActive 
          ? `Dia de tratamento ativo. ${mainActive} trabalha durante a noite para ${
              mainActive === 'BHA 2%' ? 'desobstruir poros e controlar acne' :
              mainActive === 'AHA 7%' ? 'clarear manchas e renovar a pele' :
              'estimular colágeno e reduzir rugas'
            }.`
          : 'Dia de recuperação. Foco em hidratação e reparação da barreira cutânea.'
      })
    })
  })

  return {
    weeklySchedule: schedule,
    nutritionAlerts: isPremium ? {
      waterIntake: `${Math.round(quizData.age < 30 ? 2.5 : 2)} litros por dia`,
      foodFocus: quizData.has_acne 
        ? 'Alimentos anti-inflamatórios: peixes, nozes, vegetais verdes'
        : 'Antioxidantes: frutas vermelhas, chá verde, vegetais coloridos',
      avoid: quizData.has_acne
        ? 'Laticínios, açúcar refinado, alimentos processados'
        : 'Excesso de açúcar e alimentos ultra-processados',
      beneficialFoods: 'Salmão, abacate, nozes, espinafre, cenoura, tomate, chá verde'
    } : null
  }
}

// Plano básico de emergência
function generateBasicPlan() {
  const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
  const schedule = days.map(day => ({
    day,
    morning: [
      { product: 'Limpeza Facial', brand: 'CeraVe' },
      { product: 'Hidratante', brand: 'CeraVe' },
      { product: 'Protetor Solar FPS 50+', brand: 'Isdin' }
    ],
    night: [
      { product: 'Limpeza Facial', brand: 'CeraVe' },
      { product: 'Sérum Hidratante', brand: 'The Ordinary' },
      { product: 'Creme Noturno', brand: 'CeraVe' }
    ]
  }))

  return {
    weeklySchedule: schedule,
    nutritionAlerts: null
  }
}

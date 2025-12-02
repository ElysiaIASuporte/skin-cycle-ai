import { NextRequest, NextResponse } from 'next/server'

interface UserProfile {
  name: string
  age: number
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
}

// Configuração do runtime para Edge (melhor performance na Vercel)
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const { profile } = await request.json()

    if (!profile) {
      return NextResponse.json(
        { error: 'Perfil não fornecido' },
        { status: 400 }
      )
    }

    // Verificar se a API key está disponível
    const apiKey = process.env.OPENAI_API_KEY
    
    if (!apiKey) {
      console.error('❌ OPENAI_API_KEY não configurada')
      return NextResponse.json(
        { 
          error: 'Configuração incompleta',
          details: 'A chave da API OpenAI não está configurada. Configure a variável de ambiente OPENAI_API_KEY.'
        },
        { status: 500 }
      )
    }

    console.log('🤖 Gerando rotina premium com IA para:', profile.name)

    // Importação dinâmica do OpenAI apenas quando necessário
    const { default: OpenAI } = await import('openai')
    const openai = new OpenAI({ 
      apiKey,
      timeout: 60000, // 60 segundos de timeout
      maxRetries: 2
    })

    const prompt = `Você é um dermatologista especialista em skincare. Analise o perfil abaixo e crie uma rotina semanal DETALHADA e PERSONALIZADA com EMBASAMENTO CIENTÍFICO COMPLETO.

PERFIL DO PACIENTE:
- Nome: ${profile.name}
- Idade: ${profile.age} anos
- Gênero: ${profile.gender}
- Tipo de Pele: ${profile.skin_type}
- Objetivo Principal: ${profile.main_goal}
- Experiência: ${profile.skincare_experience}
- Oleosidade: ${profile.has_oiliness ? 'Sim' : 'Não'}
- Poros Dilatados: ${profile.has_large_pores ? 'Sim' : 'Não'}
- Espinhas: ${profile.has_pimples ? 'Sim' : 'Não'}
- Acne: ${profile.has_acne ? 'Sim' : 'Não'}
- Sensibilidade (1-5): ${profile.skin_sensitivity}
- Manchas Escuras: ${profile.has_dark_spots ? 'Sim' : 'Não'}
- Rugas: ${profile.has_wrinkles ? 'Sim' : 'Não'}
- Exposição Solar: ${profile.sun_exposure}
- Qualidade do Sono (1-5): ${profile.sleep_quality}
- Nível de Estresse (1-5): ${profile.stress_level}

INSTRUÇÕES CRÍTICAS PARA ROTINA PREMIUM:
1. Crie uma rotina de 7 dias (Segunda a Domingo)
2. Para cada dia, defina rotina MANHÃ e NOITE
3. **MÍNIMO DE 5-7 PRODUTOS POR PERÍODO** (manhã e noite) - Esta é uma rotina PREMIUM avançada
4. Varie os ativos ao longo da semana (cycling de ativos)
5. Considere a experiência do usuário (iniciante = introdução gradual, avançado = mais ativos)

ESTRUTURA COMPLETA DE PRODUTOS (PREMIUM):

MANHÃ (5-7 produtos):
1. Limpeza (gel/espuma específica para o tipo de pele)
2. Tônico (balanceador de pH ou com ativos)
3. Sérum 1 (Vitamina C/Niacinamida/Ácido Hialurônico)
4. Sérum 2 (complementar ao primeiro, ex: peptídeos/antioxidantes)
5. Contorno dos Olhos (específico para área delicada)
6. Hidratante (adequado ao tipo de pele)
7. Protetor Solar FPS 50+ (obrigatório)

NOITE (5-7 produtos):
1. Demaquilante/Óleo de Limpeza (primeiro passo)
2. Limpeza (gel/espuma)
3. Tônico/Essência (preparação da pele)
4. Sérum de Tratamento (Retinol/BHA/AHA/Peptídeos - alternados)
5. Sérum Complementar (hidratação/reparação)
6. Contorno dos Olhos (versão noturna)
7. Hidratante Noturno (mais rico, reparador)
8. OPCIONAL: Óleo Facial ou Sleeping Mask (2-3x/semana)

REGRAS DE CYCLING DE ATIVOS:
- Retinol: 2-4x/semana (iniciante: 2x, avançado: 4x)
- BHA/AHA: 2-3x/semana (não no mesmo dia que Retinol)
- Vitamina C: 5-7x/semana (manhã)
- Niacinamida: pode combinar com quase tudo
- Dias de descanso: foco em hidratação e reparação (mas ainda 5+ produtos)

PARA CADA PRODUTO, FORNEÇA:
- Nome do produto específico e completo
- Marca recomendada (priorize marcas brasileiras quando possível)
- Categoria clara (Limpeza, Tônico, Sérum, etc)
- Modo de uso EXTREMAMENTE DETALHADO:
  * Quantidade exata (gotas, tamanho de moeda, etc)
  * Técnica de aplicação (movimentos, pressão, tempo de espera)
  * Ordem de aplicação
  * Tempo de absorção antes do próximo produto
- Explicação científica COMPLETA:
  * Mecanismo de ação molecular
  * Estudos clínicos com percentuais de eficácia
  * Tempo esperado para resultados
  * Concentração ideal do ativo
  * Interações com outros ativos
- 4-5 alternativas brasileiras disponíveis (com marcas reais)

ALERTAS NUTRICIONAIS E DE ESTILO DE VIDA:
- Mínimo 5 alertas personalizados baseados no perfil
- Incluir suplementos, alimentos, hábitos de sono, hidratação, etc
- Base científica para cada recomendação

Retorne APENAS um JSON válido no formato:
{
  "weeklySchedule": [
    {
      "day": "Segunda",
      "morning": [
        {
          "product": "Nome Completo do Produto",
          "brand": "Marca Específica",
          "category": "Categoria (Limpeza/Tônico/Sérum/etc)",
          "activeIngredient": "Ingrediente ativo principal e concentração",
          "howToUse": "Modo de uso EXTREMAMENTE detalhado: quantidade exata, técnica de aplicação, ordem, tempo de espera entre produtos",
          "scientificExplanation": "Explicação científica COMPLETA: mecanismo de ação molecular, estudos clínicos com percentuais (ex: 'Estudos mostram redução de 45% em manchas após 12 semanas'), tempo para resultados, concentração ideal, interações",
          "alternatives": [
            { "name": "Produto Alternativo 1", "brand": "Marca 1", "price": "Faixa de preço" },
            { "name": "Produto Alternativo 2", "brand": "Marca 2", "price": "Faixa de preço" },
            { "name": "Produto Alternativo 3", "brand": "Marca 3", "price": "Faixa de preço" },
            { "name": "Produto Alternativo 4", "brand": "Marca 4", "price": "Faixa de preço" }
          ]
        }
      ],
      "night": [...],
      "explanation": "Explicação detalhada da estratégia deste dia específico, porquê esses ativos foram escolhidos e como trabalham em sinergia",
      "expectedResults": "Resultados esperados ao seguir esta rotina neste dia"
    }
  ],
  "nutritionAlerts": [
    {
      "icon": "🥗",
      "title": "Título do Alerta",
      "description": "Descrição detalhada e personalizada",
      "action": "Ação específica sugerida",
      "scientificBasis": "Base científica completa com estudos e mecanismos",
      "priority": "Alta/Média/Baixa"
    }
  ],
  "overallStrategy": "Explicação COMPLETA da estratégia geral: porquê essa combinação de ativos, como eles trabalham juntos, timeline de resultados esperados, ajustes futuros recomendados",
  "progressTracking": "Como acompanhar o progresso e quando esperar resultados visíveis",
  "importantWarnings": "Avisos importantes sobre uso, possíveis reações, quando procurar dermatologista"
}`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'Você é um dermatologista PhD especialista em skincare que cria rotinas PREMIUM personalizadas baseadas em evidências científicas rigorosas. Suas rotinas são COMPLETAS e AVANÇADAS, com MÍNIMO 5-7 produtos por período. Sempre retorne JSON válido com informações científicas detalhadas.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 8000,
      response_format: { type: 'json_object' }
    })

    const responseText = completion.choices[0].message.content
    
    if (!responseText) {
      throw new Error('Resposta vazia da IA')
    }

    const aiResponse = JSON.parse(responseText)

    console.log('✅ Rotina premium AVANÇADA gerada com sucesso!')

    return NextResponse.json({
      success: true,
      data: aiResponse
    })

  } catch (error) {
    console.error('❌ Erro ao gerar rotina premium:', error)
    
    return NextResponse.json(
      { 
        error: 'Erro ao gerar rotina',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}

// Google Vision API - Reconhecimento de Produtos em Imagens
// Requer: NEXT_PUBLIC_GOOGLE_VISION_API_KEY no .env.local

interface VisionApiResponse {
  responses: Array<{
    textAnnotations?: Array<{
      description: string
      locale?: string
    }>
    webDetection?: {
      webEntities?: Array<{
        description: string
        score: number
      }>
      bestGuessLabels?: Array<{
        label: string
      }>
    }
  }>
}

interface ProductRecognitionResult {
  detectedText: string[]
  possibleBrands: string[]
  possibleIngredients: string[]
  confidence: number
}

// Marcas conhecidas para detecção
const KNOWN_BRANDS = [
  'La Roche-Posay', 'SkinCeuticals', 'Vichy', 'Ada Tina', 'Creamy', 
  'Principia', 'Sallve', 'The Ordinary', 'Neutrogena', 'CeraVe', 
  'Dermage', 'Avène', 'Bioderma', 'Eucerin', 'Cetaphil'
]

// Ingredientes ativos para detecção
const KNOWN_INGREDIENTS = [
  { keywords: ['retinol', 'retinal', 'retin'], value: 'retinol' },
  { keywords: ['vitamin c', 'vitamina c', 'ascorbic', 'ácido ascórbico'], value: 'vitc' },
  { keywords: ['niacinamide', 'niacinamida', 'vitamin b3'], value: 'niacinamide' },
  { keywords: ['aha', 'glycolic', 'glicólico', 'lactic', 'lático'], value: 'aha' },
  { keywords: ['bha', 'salicylic', 'salicílico'], value: 'bha' },
  { keywords: ['peptide', 'peptídeo', 'peptídeos'], value: 'peptides' },
  { keywords: ['ceramide', 'ceramida'], value: 'ceramides' },
  { keywords: ['hyaluronic', 'hialurônico'], value: 'hydration' },
]

export async function recognizeProductFromImage(imageFile: File): Promise<ProductRecognitionResult> {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_VISION_API_KEY
  
  if (!apiKey) {
    throw new Error('Google Vision API key não configurada')
  }

  // Converter imagem para base64
  const base64Image = await fileToBase64(imageFile)
  
  // Chamar Google Vision API
  const response = await fetch(
    `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            image: {
              content: base64Image.split(',')[1], // Remove o prefixo data:image/...
            },
            features: [
              { type: 'TEXT_DETECTION', maxResults: 10 },
              { type: 'WEB_DETECTION', maxResults: 10 },
            ],
          },
        ],
      }),
    }
  )

  if (!response.ok) {
    throw new Error('Erro ao chamar Google Vision API')
  }

  const data: VisionApiResponse = await response.json()
  
  // Processar resultados
  return processVisionResults(data)
}

function processVisionResults(data: VisionApiResponse): ProductRecognitionResult {
  const result: ProductRecognitionResult = {
    detectedText: [],
    possibleBrands: [],
    possibleIngredients: [],
    confidence: 0,
  }

  const response = data.responses[0]
  
  if (!response) {
    return result
  }

  // Extrair todo o texto detectado
  if (response.textAnnotations && response.textAnnotations.length > 0) {
    const fullText = response.textAnnotations[0].description.toLowerCase()
    result.detectedText = fullText.split('\n').filter(line => line.trim())
    
    // Detectar marcas
    KNOWN_BRANDS.forEach(brand => {
      if (fullText.includes(brand.toLowerCase())) {
        result.possibleBrands.push(brand)
      }
    })
    
    // Detectar ingredientes
    KNOWN_INGREDIENTS.forEach(ingredient => {
      const found = ingredient.keywords.some(keyword => 
        fullText.includes(keyword.toLowerCase())
      )
      if (found && !result.possibleIngredients.includes(ingredient.value)) {
        result.possibleIngredients.push(ingredient.value)
      }
    })
  }

  // Usar Web Detection para melhorar resultados
  if (response.webDetection?.webEntities) {
    response.webDetection.webEntities.forEach(entity => {
      const description = entity.description.toLowerCase()
      
      // Verificar marcas
      KNOWN_BRANDS.forEach(brand => {
        if (description.includes(brand.toLowerCase()) && 
            !result.possibleBrands.includes(brand)) {
          result.possibleBrands.push(brand)
        }
      })
    })
  }

  // Calcular confiança baseado em quantas informações foram detectadas
  let confidenceScore = 0
  if (result.possibleBrands.length > 0) confidenceScore += 50
  if (result.possibleIngredients.length > 0) confidenceScore += 30
  if (result.detectedText.length > 3) confidenceScore += 20
  
  result.confidence = Math.min(confidenceScore, 100)

  return result
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// Função auxiliar para sugerir produto baseado no reconhecimento
export function suggestProductFromRecognition(
  recognition: ProductRecognitionResult,
  availableProducts: any[]
): any | null {
  if (recognition.possibleBrands.length === 0) {
    return null
  }

  // Tentar encontrar produto exato
  const brand = recognition.possibleBrands[0]
  const ingredient = recognition.possibleIngredients[0]

  const exactMatch = availableProducts.find(
    p => p.brand === brand && (!ingredient || p.ingredient === ingredient)
  )

  if (exactMatch) {
    return exactMatch
  }

  // Tentar encontrar por marca apenas
  const brandMatch = availableProducts.find(p => p.brand === brand)
  
  return brandMatch || null
}

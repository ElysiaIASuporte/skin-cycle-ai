/**
 * Helper para identificar produtos usando IA quando não encontrados no banco
 * Usa a API RapidAPI ChatGPT-42 para processar descrições de produtos
 */

interface AIProductResponse {
  success: boolean;
  productName?: string;
  ingredient?: string;
  usage?: string;
  error?: string;
}

export async function identifyProductWithAI(userInput: string): Promise<AIProductResponse> {
  try {
    const prompt = `Analise este produto de skincare e retorne APENAS um JSON válido com estas chaves:
{
  "productName": "nome do produto",
  "ingredient": "retinol|vitc|niacinamide|aha|bha|peptides|ceramides|hydration",
  "usage": "morning|night|both"
}

Produto descrito: ${userInput}

Regras:
- Se for retinol/tretinoína: ingredient="retinol", usage="night"
- Se for vitamina C/ácido ascórbico: ingredient="vitc", usage="morning"
- Se for niacinamida: ingredient="niacinamide", usage="both"
- Se for ácido glicólico/lático/mandélico: ingredient="aha", usage="night"
- Se for ácido salicílico: ingredient="bha", usage="night"
- Se for peptídeos: ingredient="peptides", usage="both"
- Se for ceramidas: ingredient="ceramides", usage="both"
- Se for hidratante/ácido hialurônico: ingredient="hydration", usage="both"`;

    const response = await fetch('https://chatgpt-42.p.rapidapi.com/aitohuman', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-rapidapi-host': 'chatgpt-42.p.rapidapi.com',
        'x-rapidapi-key': '737c7d27b8mshfe6ef4c3a87be5fp109b5ajsnc927428a9aad'
      },
      body: JSON.stringify({ text: prompt })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    
    // A API retorna { result: "texto processado" }
    const aiResponse = data.result || data.text || '';
    
    // Tentar extrair JSON da resposta
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        success: true,
        productName: parsed.productName || userInput,
        ingredient: parsed.ingredient || 'hydration',
        usage: parsed.usage || 'both'
      };
    }

    // Fallback: análise simples baseada em palavras-chave
    return analyzeProductKeywords(userInput);

  } catch (error) {
    console.error('Erro ao identificar produto com IA:', error);
    // Fallback para análise de palavras-chave
    return analyzeProductKeywords(userInput);
  }
}

/**
 * Fallback: análise simples por palavras-chave
 */
function analyzeProductKeywords(text: string): AIProductResponse {
  const lowerText = text.toLowerCase();
  
  let ingredient = 'hydration';
  let usage = 'both';

  // Detectar ingrediente
  if (lowerText.includes('retinol') || lowerText.includes('tretinoína')) {
    ingredient = 'retinol';
    usage = 'night';
  } else if (lowerText.includes('vitamina c') || lowerText.includes('ácido ascórbico')) {
    ingredient = 'vitc';
    usage = 'morning';
  } else if (lowerText.includes('niacinamida')) {
    ingredient = 'niacinamide';
  } else if (lowerText.includes('glicólico') || lowerText.includes('lático') || lowerText.includes('mandélico')) {
    ingredient = 'aha';
    usage = 'night';
  } else if (lowerText.includes('salicílico')) {
    ingredient = 'bha';
    usage = 'night';
  } else if (lowerText.includes('peptídeo') || lowerText.includes('peptide')) {
    ingredient = 'peptides';
  } else if (lowerText.includes('ceramida')) {
    ingredient = 'ceramides';
  }

  return {
    success: true,
    productName: text,
    ingredient,
    usage
  };
}

/**
 * Buscar produtos no banco de dados do Supabase
 */
export async function searchProductsInDatabase(query: string, supabase: any) {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .ilike('name', `%${query}%`)
      .limit(10);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    return [];
  }
}

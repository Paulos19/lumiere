

import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Recipe, RecipeSummary, ShoppingList, OnboardingPreferences } from '../types';

// Helper to get a fresh client instance with the latest env key
const getAiClient = () => {
  const apiKey = process.env.API_KEY || '';
  if (!apiKey) {
    console.warn("API Key not found in process.env");
  }
  return new GoogleGenAI({ apiKey });
};

// 1. Schema for the Menu Catalog (List of 50)
const catalogSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    recipes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          difficulty: { type: Type.STRING, enum: ['Fácil', 'Médio', 'Sofisticado'] },
          complexityLevel: { type: Type.STRING, enum: ['Simples', 'Elaborada'] }
        },
        required: ["id", "title", "description", "difficulty", "complexityLevel"]
      }
    }
  }
};

// 2. Schema for the Full Recipe
const recipeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    category: { type: Type.STRING },
    prepTime: { type: Type.STRING },
    portions: { type: Type.STRING, description: "Quantidade exata de porções (ex: Serve 6 pessoas)" },
    difficulty: { type: Type.STRING },
    complexityRating: { type: Type.STRING, enum: ['Simples', 'Elaborada'] },
    ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
    instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
    stepPrompts: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Descrição visual EXTREMAMENTE detalhada da ação física deste passo específico para gerar uma foto didática." 
    },
    platingTips: { type: Type.STRING },
    visualDescription: { type: Type.STRING },
    dietTags: { type: Type.ARRAY, items: { type: Type.STRING } },
    // New Fields
    macros: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.STRING },
        protein: { type: Type.STRING },
        carbs: { type: Type.STRING },
        fat: { type: Type.STRING }
      },
      description: "Informação nutricional aproximada por porção."
    },
    functionalNotes: { type: Type.STRING, description: "Nota explicativa sobre como a receita atende aos filtros funcionais selecionados." }
  },
  required: ["title", "description", "category", "ingredients", "instructions", "platingTips", "visualDescription", "dietTags", "portions", "stepPrompts"]
};

// 3. Schema for Shopping List
const shoppingListSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          quantity: { type: Type.STRING },
          estimatedPrice: { type: Type.STRING, description: "Preço estimado em Reais (R$) no Brasil para esta quantidade." }
        }
      }
    },
    totalEstimated: { type: Type.STRING, description: "Soma total estimada em Reais (R$)" }
  }
};

// --- HELPER: BUILD FUNCTIONAL RULES ---
const buildFunctionalRules = (filters: string[]): string => {
    if (!filters || filters.length === 0) return "";

    let rules = "\n\n=== REGRAS DE SAÚDE FUNCIONAL (OBRIGATÓRIO) ===\n";
    
    if (filters.includes('Anti-Inflamatório')) {
        rules += "- ANTI-INFLAMATÓRIO: Elimine açúcar refinado, óleos inflamatórios (soja, milho), glúten e lácteos comuns. Use azeite, cúrcuma, gengibre, vegetais verdes e peixes.\n";
    }
    if (filters.includes('Renal')) {
        rules += "- RENAL: Controle rigoroso de potássio, fósforo e sódio. EVITE: tomate, banana, feijão, chocolate, espinafre. USE: maçã, arroz branco, repolho, pepino.\n";
    }
    if (filters.includes('Fígado Gorduroso')) {
        rules += "- FÍGADO GORDUROSO: Zero gordura saturada/fritura, zero álcool, zero frutose concentrada. Priorize alimentos amargos (rúcula), limão, vegetais crucíferos.\n";
    }
    if (filters.includes('Estômago Sensível')) {
        rules += "- ESTÔMAGO SENSÍVEL/GASTRITE: Baixa acidez. EVITE: limão, tomate, cebola crua, alho excessivo, pimenta, café, fritura. Texturas macias e cozidas.\n";
    }
    if (filters.includes('Baixa Gordura')) {
        rules += "- BAIXA GORDURA: Máximo 3% de gordura total. Zero óleo adicionado se possível. Métodos: Vapor, Grelhado, Assado sem óleo.\n";
    }
    if (filters.includes('Zero Lactose')) {
        rules += "- ZERO LACTOSE: Substitua qualquer lácteo por equivalente vegetal ou sem lactose certificado.\n";
    }
    if (filters.includes('Zero Glúten')) {
        rules += "- ZERO GLÚTEN: Proibido trigo, centeio, cevada. Use farinhas de amêndoas, arroz, fécula.\n";
    }
    if (filters.includes('Baixa Acidez')) {
        rules += "- BAIXA ACIDEZ: Sem vinagre, limão, laranja, tomate.\n";
    }
    if (filters.includes('Fitness')) {
        rules += "- FITNESS: Alta densidade proteica. Macros equilibrados. Carboidratos complexos.\n";
    }
    
    // Check for Bariatric phases
    const bariatricFilter = filters.find(f => f.includes('Bariátricos'));
    if (bariatricFilter) {
        if (bariatricFilter.includes('Líquida')) {
             rules += "- BARIÁTRICA (FASE LÍQUIDA): Apenas líquidos coados e caldos ralos. Sem resíduos sólidos. Proteína líquida.\n";
        } else if (bariatricFilter.includes('Pastosa')) {
             rules += "- BARIÁTRICA (FASE PASTOSA): Textura de purê homogêneo. Sem pedaços. Carne processada/liquidificada.\n";
        } else if (bariatricFilter.includes('Sólida')) {
             rules += "- BARIÁTRICA (FASE SÓLIDA): Porções muito pequenas (max 200g). Carnes macias e úmidas. Priorize proteína. Evite líquidos durante a refeição.\n";
        }
    }

    rules += "APLIQUE ESTAS REGRAS SOMADAS À CATEGORIA DA RECEITA. Se houver conflito, a regra de saúde prevalece.\n";
    return rules;
};

// --- API FUNCTIONS ---

export const generateMenuCatalog = async (
  moduleModifier: string,
  category: string,
  userPreferences?: OnboardingPreferences
): Promise<RecipeSummary[]> => {
  const ai = getAiClient();

  let context = `Contexto da Dieta/Estilo: ${moduleModifier}`;
  let functionalContext = "";
  
  if (userPreferences) {
    context += `
      ATENÇÃO - MENU PERSONALIZADO (SUR MESURE):
      - Convidados: ${userPreferences.guestCount}
      - Restrições Básicas: ${userPreferences.restrictions.join(', ') || 'Nenhuma'}
      - Orçamento: ${userPreferences.budget}
      - Dificuldade: ${userPreferences.difficulty}
    `;
    
    // Add Functional Rules
    if (userPreferences.functionalFilters && userPreferences.functionalFilters.length > 0) {
        functionalContext = buildFunctionalRules(userPreferences.functionalFilters);
        context += `\n${functionalContext}\n IMPORTANTE: Todos os 50 pratos DEVEM respeitar os filtros funcionais acima.`;
    }
  }

  const prompt = `
    Atue como um Chef Executivo de classe mundial e Nutricionista Clínico.
    ${context}
    Categoria Solicitada: ${category}
    
    Gere uma lista com EXATAMENTE 50 sugestões de pratos.
    
    A lista deve ser RIGOROSAMENTE dividida em dois estilos distintos para classificação (Equilíbrio 25/25):
    1. Estilo 'Simples' (Popular/Tradicional) - 25 receitas: Receitas afetivas, fáceis.
    2. Estilo 'Elaborada' (Alta Gastronomia) - 25 receitas: Sofisticadas, técnicas avançadas.
    
    Retorne apenas o JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: catalogSchema,
      },
    });

    const text = response.text;
    if (!text) return [];
    const data = JSON.parse(text);
    return data.recipes || [];
  } catch (error) {
    console.error("Catalog Generation Error:", error);
    return [];
  }
};

export const generateFullRecipe = async (
  recipeTitle: string,
  moduleModifier: string,
  category: string,
  userPreferences?: OnboardingPreferences
): Promise<Recipe> => {
  const ai = getAiClient();

  let context = `Contexto: ${moduleModifier}`;
  let portionsInstruction = "";
  
  if (userPreferences) {
    portionsInstruction = `AJUSTE A RECEITA PARA EXATAMENTE ${userPreferences.guestCount} PESSOAS.`;
    
    if (userPreferences.functionalFilters && userPreferences.functionalFilters.length > 0) {
        context += buildFunctionalRules(userPreferences.functionalFilters);
    }
  }

  const prompt = `
    Crie a receita completa para: "${recipeTitle}".
    ${context}
    Categoria: ${category}
    ${portionsInstruction}
    
    Requisitos:
    1. Se houver filtros funcionais ativos (Renal, Anti-inflamatório, etc), a lista de ingredientes e o modo de preparo DEVEM ser adaptados clinicamente.
    2. Inclua uma nota 'functionalNotes' explicando as adaptações feitas para a saúde.
    3. Calcule os Macros (Calorias, Proteína, Carb, Gordura) por porção.
    
    Retorne JSON compatível com o schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No content generated");
    return JSON.parse(text) as Recipe;
  } catch (error) {
    console.error("Recipe Generation Error:", error);
    throw error;
  }
};

export const generateShoppingList = async (ingredients: string[], servings: string): Promise<ShoppingList> => {
  const ai = getAiClient();
  const prompt = `
    Analise a seguinte lista de ingredientes para uma receita que serve: "${servings}".
    Ingredientes:
    ${ingredients.join('\n')}

    Crie uma Lista de Compras organizada.
    1. Consolide itens repetidos.
    2. Estime o preço médio de mercado no Brasil para cada item (apenas uma estimativa aproximada para o fim de ano).
    3. Calcule o total estimado.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: shoppingListSchema
      }
    });
    const text = response.text;
    if(!text) throw new Error("No shopping list generated");
    return JSON.parse(text) as ShoppingList;
  } catch (error) {
    console.error("Shopping List Error", error);
    throw error;
  }
}

export const generateImage = async (visualDescription: string, isStep: boolean = false): Promise<string> => {
  const ai = getAiClient();

  // Prompt Engineering for Ultra-Realistic Results
  const context = isStep 
    ? "Fotografia Macro Culinária (Lente 100mm). Foco extremo na ação e textura do ingrediente. Iluminação de estúdio suave, ultra-realista 8k, cores vibrantes, didático mas artístico. Capture o movimento (vapor, gotas, corte). Estilo lúdico e educativo. Sem texto." 
    : "Fotografia Gastronômica Premiada (Estilo Capa de Revista Vogue Living ou Guia Michelin). Câmera Hasselblad X2D, Lente 85mm f/1.2. Iluminação 'Rembrandt' dramática e quente vinda da lateral. Profundidade de campo rasa (Bokeh rico e cremoso). Mesa de festa de fim de ano luxuosa ao fundo (velas, cristais). Texturas nítidas, food styling impecável, ultra-realista 8k. Sem texto.";

  const prompt = `
    ${context}
    DESCRIÇÃO DA CENA: ${visualDescription}.
    
    Estilo: Fotografia publicitária de alimentos de altíssimo padrão.
    Qualidade: Raw photo, hyper-realistic, highly detailed, sharp focus.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: prompt,
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image returned");
  } catch (error) {
    console.error("Image Gen Error:", error);
    return `https://picsum.photos/800/600?blur=2`;
  }
};

export const generateCookingVideo = async (
  recipeTitle: string, 
  visualDescription: string,
  stepsSummary: string
): Promise<string> => {
  if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
    }
  }
  
  const ai = getAiClient();
  const apiKey = process.env.API_KEY || '';

  try {
    const videoPrompt = `
      Cinematic montage showing the preparation of ${recipeTitle}.
      Details: ${visualDescription}.
      Key actions: ${stepsSummary}.
      Style: Professional culinary cinematography, slow motion, close-up macro shots, steam rising, elegant plating, 4k resolution, soft luxury lighting. 
      Photorealistic, appetizing.
    `;

    console.log("Starting Video Gen...", videoPrompt);

    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: videoPrompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.log("Video gen status:", operation.metadata);
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (downloadLink) {
      const response = await fetch(`${downloadLink}&key=${apiKey}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch video content: ${response.statusText}`);
      }
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    }
    throw new Error("Video generation completed but no link found.");

  } catch (error: any) {
    console.error("Video Generation Error:", error);
    
    const errorMessage = error?.message || '';
    if (errorMessage.includes("Requested entity was not found") || error?.status === 404 || error?.code === 404) {
      if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
        await window.aistudio.openSelectKey();
        throw new Error("API Key Configuration Required. Please select a valid paid API key to use Veo.");
      }
    }
    throw error;
  }
};
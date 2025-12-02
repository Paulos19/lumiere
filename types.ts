export interface OnboardingPreferences {
  guestCount: number;
  restrictions: string[];
  budget: 'Baixo' | 'Médio' | 'Luxo';
  difficulty: 'Iniciante' | 'Intermediário' | 'Chef';
  availableTime: string;
  functionalFilters: string[]; // New field for health filters
}

export interface RecipeSummary {
  id: string;
  title: string;
  description: string;
  difficulty: 'Fácil' | 'Médio' | 'Sofisticado';
  complexityLevel: 'Simples' | 'Elaborada';
}

export interface Recipe {
  id?: string;
  title: string;
  description: string;
  category: 'Entrada' | 'Petisco' | 'Prato Principal' | 'Sobremesa' | 'Bebida Não Alcoólica';
  prepTime: string;
  portions: string;
  difficulty: 'Fácil' | 'Médio' | 'Sofisticado';
  complexityRating: 'Simples' | 'Elaborada';
  ingredients: string[];
  instructions: string[];
  platingTips: string;
  visualDescription: string; 
  imageUrl?: string; 
  videoUrl?: string;
  dietTags: string[];
  stepPrompts?: string[];
  stepImages?: string[];
  // New Nutrition Fields
  macros?: {
    calories: string;
    protein: string;
    carbs: string;
    fat: string;
  };
  functionalNotes?: string;
}

export interface ShoppingItem {
  name: string;
  quantity: string;
  estimatedPrice: string;
}

export interface ShoppingList {
  items: ShoppingItem[];
  totalEstimated: string;
}

export interface ModuleConfig {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
  promptModifier: string;
  isPersonalized?: boolean;
}

export type UserState = 'guest' | 'authenticated';

export enum AppSection {
  LANDING = 'LANDING',
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  KITCHEN = 'KITCHEN',
  BONUS = 'BONUS'
}
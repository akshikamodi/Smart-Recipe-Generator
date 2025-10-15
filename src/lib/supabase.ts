import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Recipe {
  id: string;
  name: string;
  description: string;
  ingredients: Array<{
    name: string;
    amount: string;
    unit: string;
  }>;
  instructions: string[];
  prep_time: number;
  cook_time: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  cuisine: string;
  dietary_tags: string[];
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  image_url: string;
  average_rating: number;
  rating_count: number;
  created_at: string;
}

export interface IngredientSubstitution {
  id: string;
  ingredient: string;
  substitutes: string[];
}

export interface UserPreferences {
  id: string;
  user_id: string;
  dietary_restrictions: string[];
  favorite_cuisines: string[];
  disliked_ingredients: string[];
}

export interface UserRecipeRating {
  id: string;
  user_id: string;
  recipe_id: string;
  rating: number;
}

export interface UserSavedRecipe {
  id: string;
  user_id: string;
  recipe_id: string;
}

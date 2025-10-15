import { Recipe, IngredientSubstitution } from '../lib/supabase';

export interface RecipeMatch {
  recipe: Recipe;
  matchScore: number;
  matchedIngredients: string[];
  missingIngredients: string[];
  substitutionSuggestions: Array<{
    missing: string;
    substitutes: string[];
  }>;
}

export function normalizeIngredientName(ingredient: string): string {
  return ingredient
    .toLowerCase()
    .trim()
    .replace(/s$/, '')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');
}

export function findIngredientMatch(
  userIngredient: string,
  recipeIngredient: string
): boolean {
  const normalizedUser = normalizeIngredientName(userIngredient);
  const normalizedRecipe = normalizeIngredientName(recipeIngredient);

  return (
    normalizedUser === normalizedRecipe ||
    normalizedUser.includes(normalizedRecipe) ||
    normalizedRecipe.includes(normalizedUser)
  );
}

export function calculateMatchScore(
  userIngredients: string[],
  recipeIngredients: Array<{ name: string }>,
  substitutions: IngredientSubstitution[]
): {
  score: number;
  matched: string[];
  missing: string[];
  substitutionSuggestions: Array<{ missing: string; substitutes: string[] }>;
} {
  const matched: string[] = [];
  const missing: string[] = [];
  const substitutionSuggestions: Array<{ missing: string; substitutes: string[] }> = [];

  const normalizedUserIngredients = userIngredients.map(normalizeIngredientName);

  for (const recipeIng of recipeIngredients) {
    let isMatched = false;

    for (const userIng of userIngredients) {
      if (findIngredientMatch(userIng, recipeIng.name)) {
        matched.push(recipeIng.name);
        isMatched = true;
        break;
      }
    }

    if (!isMatched) {
      missing.push(recipeIng.name);

      const normalizedRecipeIng = normalizeIngredientName(recipeIng.name);
      const substitution = substitutions.find(sub =>
        normalizeIngredientName(sub.ingredient) === normalizedRecipeIng
      );

      if (substitution && substitution.substitutes.length > 0) {
        const availableSubstitutes = substitution.substitutes.filter(sub =>
          normalizedUserIngredients.some(userIng =>
            findIngredientMatch(userIng, sub)
          )
        );

        if (availableSubstitutes.length > 0) {
          substitutionSuggestions.push({
            missing: recipeIng.name,
            substitutes: availableSubstitutes
          });
        }
      }
    }
  }

  const baseScore = (matched.length / recipeIngredients.length) * 100;
  const substitutionBonus = (substitutionSuggestions.length / missing.length) * 10 || 0;
  const score = Math.min(100, baseScore + substitutionBonus);

  return {
    score: Math.round(score),
    matched,
    missing,
    substitutionSuggestions
  };
}

export function matchRecipes(
  userIngredients: string[],
  recipes: Recipe[],
  substitutions: IngredientSubstitution[],
  filters?: {
    difficulty?: string[];
    maxCookTime?: number;
    dietaryTags?: string[];
    cuisines?: string[];
    minMatchScore?: number;
  }
): RecipeMatch[] {
  const matches: RecipeMatch[] = [];

  for (const recipe of recipes) {
    if (filters?.difficulty && filters.difficulty.length > 0) {
      if (!filters.difficulty.includes(recipe.difficulty)) {
        continue;
      }
    }

    if (filters?.maxCookTime && recipe.cook_time > filters.maxCookTime) {
      continue;
    }

    if (filters?.dietaryTags && filters.dietaryTags.length > 0) {
      const hasAllTags = filters.dietaryTags.every(tag =>
        recipe.dietary_tags.includes(tag)
      );
      if (!hasAllTags) {
        continue;
      }
    }

    if (filters?.cuisines && filters.cuisines.length > 0) {
      if (!filters.cuisines.includes(recipe.cuisine)) {
        continue;
      }
    }

    const matchResult = calculateMatchScore(
      userIngredients,
      recipe.ingredients,
      substitutions
    );

    const minScore = filters?.minMatchScore || 30;
    if (matchResult.score >= minScore) {
      matches.push({
        recipe,
        matchScore: matchResult.score,
        matchedIngredients: matchResult.matched,
        missingIngredients: matchResult.missing,
        substitutionSuggestions: matchResult.substitutionSuggestions
      });
    }
  }

  return matches.sort((a, b) => b.matchScore - a.matchScore);
}

export function adjustServings(
  recipe: Recipe,
  newServings: number
): Recipe {
  const ratio = newServings / recipe.servings;

  return {
    ...recipe,
    servings: newServings,
    ingredients: recipe.ingredients.map(ing => {
      const amount = parseFloat(ing.amount);
      if (isNaN(amount)) {
        return ing;
      }

      const newAmount = (amount * ratio).toFixed(2);
      return {
        ...ing,
        amount: newAmount.replace(/\.00$/, '')
      };
    }),
    nutrition: {
      calories: Math.round(recipe.nutrition.calories * ratio),
      protein: Math.round(recipe.nutrition.protein * ratio),
      carbs: Math.round(recipe.nutrition.carbs * ratio),
      fat: Math.round(recipe.nutrition.fat * ratio),
      fiber: Math.round(recipe.nutrition.fiber * ratio)
    }
  };
}

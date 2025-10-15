import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.error("⚠️ Gemini API key is missing! Add VITE_GEMINI_API_KEY to your .env file");
}

// Try to initialize - will throw error if API key is invalid
let genAI: GoogleGenerativeAI | null = null;
try {
  genAI = new GoogleGenerativeAI(API_KEY);
} catch (error) {
  console.error("Failed to initialize Gemini API:", error);
}

// List of model names to try (in order of preference)
const MODEL_NAMES_TO_TRY = [
  "gemini-1.5-flash-latest",
  "gemini-1.5-flash",
  "gemini-1.5-pro-latest", 
  "gemini-1.5-pro",
  "gemini-2.0-flash",
  "models/gemini-1.5-flash-latest",
  "models/gemini-1.5-flash",
  "models/gemini-1.5-pro-latest",
  "models/gemini-1.5-pro",
];

export interface AIGeneratedRecipe {
  name: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  prep_time: number;
  cook_time: number;
  servings: number;
  cuisine: string;
  dietary_tags: string[];
  ingredients: Array<{
    name: string;
    amount: string;
    unit: string;
  }>;
  instructions: string[];
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
}

export interface IngredientSubstitution {
  substitute: string;
  reason: string;
  ratio: string;
}

/**
 * Try to find a working model by testing each one
 */
async function getWorkingModel(): Promise<any> {
  if (!genAI) {
    throw new Error("Gemini API not initialized. Check your API key.");
  }

  let lastError: any = null;

  for (const modelName of MODEL_NAMES_TO_TRY) {
    try {
      console.log(`🔍 Trying model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      
      // Test with a simple prompt
      const testResult = await model.generateContent("test");
      await testResult.response.text(); // Make sure we can get text
      
      console.log(`✅ Found working model: ${modelName}`);
      return model;
    } catch (error: any) {
      console.log(`❌ ${modelName} failed: ${error.message?.substring(0, 100)}`);
      lastError = error;
      continue;
    }
  }

  // If we get here, no models worked
  throw new Error(
    `No working Gemini models found. Please check:\n` +
    `1. Your API key is valid (get one from https://aistudio.google.com/app/apikeys)\n` +
    `2. The Gemini API is enabled for your key\n` +
    `3. Your @google/generative-ai package is up to date\n` +
    `Last error: ${lastError?.message || "Unknown"}`
  );
}

// Cache the working model
let cachedWorkingModel: any = null;

async function getModel(): Promise<any> {
  if (cachedWorkingModel) {
    return cachedWorkingModel;
  }
  
  cachedWorkingModel = await getWorkingModel();
  return cachedWorkingModel;
}

/**
 * Generate recipes using AI based on available ingredients
 */
export async function generateRecipesFromIngredients(
  ingredients: string[],
  dietaryPreferences: string[] = [],
  count: number = 3
): Promise<AIGeneratedRecipe[]> {
  if (!API_KEY) {
    throw new Error(
      "Gemini API key is not configured. Please:\n" +
      "1. Get an API key from https://aistudio.google.com/app/apikeys\n" +
      "2. Add VITE_GEMINI_API_KEY=your_key to your .env file\n" +
      "3. Restart your dev server"
    );
  }

  if (!ingredients || ingredients.length === 0) {
    throw new Error("Please provide at least one ingredient");
  }

  try {
    console.log("🚀 Getting working model...");
    const model = await getModel();

    const prompt = `
You are a professional chef and nutritionist. Generate ${count} diverse, creative recipes using these ingredients.

AVAILABLE INGREDIENTS: ${ingredients.join(", ")}
DIETARY PREFERENCES: ${dietaryPreferences.length > 0 ? dietaryPreferences.join(", ") : "None"}

REQUIREMENTS:
- Use as many of the provided ingredients as possible
- Create realistic, cookable recipes
- Provide accurate nutritional estimates
- Make recipes diverse in cuisine and style
- Each recipe should use at least 50% of the available ingredients

CRITICAL: Return ONLY a valid JSON array with NO markdown formatting, NO code blocks, NO explanations.
Start with [ and end with ]. Use this EXACT format:

[
  {
    "name": "Delicious Recipe Name",
    "description": "Short appealing description of the dish",
    "difficulty": "easy",
    "prep_time": 15,
    "cook_time": 30,
    "servings": 4,
    "cuisine": "Italian",
    "dietary_tags": ["vegetarian"],
    "ingredients": [
      {"name": "tomato", "amount": "2", "unit": "cups"},
      {"name": "pasta", "amount": "200", "unit": "grams"}
    ],
    "instructions": [
      "First step with clear details",
      "Second step with clear details",
      "Third step with clear details"
    ],
    "nutrition": {
      "calories": 350,
      "protein": 25,
      "carbs": 40,
      "fat": 12,
      "fiber": 6
    }
  }
]
`;

    console.log("🔄 Sending request to Gemini API...");
    
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Request timeout after 30 seconds")), 30000)
    );

    const result = await Promise.race([
      model.generateContent(prompt),
      timeoutPromise
    ]);

    const response = await (result as any).response;
    const rawText = response.text();
    
    console.log("📥 Raw API Response (first 200 chars):", rawText.substring(0, 200) + "...");

    // Clean the response - remove markdown code blocks
    let cleanedText = rawText.trim();
    
    // Remove markdown code blocks (```json or ```)
    cleanedText = cleanedText.replace(/```json\s*/g, "");
    cleanedText = cleanedText.replace(/```\s*/g, "");
    
    // Find JSON array in the text
    const jsonMatch = cleanedText.match(/\[\s*\{[\s\S]*\}\s*\]/);
    
    if (!jsonMatch) {
      console.error("❌ No JSON array found in response");
      console.error("Cleaned text:", cleanedText.substring(0, 500));
      throw new Error(
        "AI returned invalid format. The response doesn't contain a valid JSON array. Please try again."
      );
    }

    const jsonText = jsonMatch[0];
    console.log("✅ Extracted JSON (first 200 chars):", jsonText.substring(0, 200) + "...");

    // Parse JSON
    let recipes: any[];
    try {
      recipes = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("❌ JSON Parse Error:", parseError);
      console.error("Attempted to parse:", jsonText.substring(0, 500));
      throw new Error(
        "AI returned malformed JSON. This might be a temporary issue. Please try again."
      );
    }

    // Validate array
    if (!Array.isArray(recipes)) {
      throw new Error("AI response is not an array. Please try again.");
    }

    if (recipes.length === 0) {
      throw new Error("AI didn't generate any recipes. Please try with different ingredients.");
    }

    console.log(`✅ Successfully parsed ${recipes.length} recipes`);

    // Validate and normalize each recipe
    const normalizedRecipes: AIGeneratedRecipe[] = recipes.map((recipe: any, index: number) => {
      return {
        name: recipe.name || `Recipe ${index + 1}`,
        description: recipe.description || "A delicious homemade dish",
        difficulty: ["easy", "medium", "hard"].includes(recipe.difficulty?.toLowerCase())
          ? recipe.difficulty.toLowerCase()
          : "medium",
        prep_time: Number(recipe.prep_time) || 15,
        cook_time: Number(recipe.cook_time) || 30,
        servings: Number(recipe.servings) || 4,
        cuisine: recipe.cuisine || "International",
        dietary_tags: Array.isArray(recipe.dietary_tags) 
          ? recipe.dietary_tags.filter((tag: any) => typeof tag === 'string')
          : [],
        ingredients: Array.isArray(recipe.ingredients) 
          ? recipe.ingredients.map((ing: any) => ({
              name: String(ing.name || ing),
              amount: String(ing.amount || "1"),
              unit: String(ing.unit || "unit")
            }))
          : [],
        instructions: Array.isArray(recipe.instructions)
          ? recipe.instructions.filter((step: any) => typeof step === 'string' && step.trim())
          : ["Follow standard cooking procedures"],
        nutrition: {
          calories: Number(recipe.nutrition?.calories) || 0,
          protein: Number(recipe.nutrition?.protein) || 0,
          carbs: Number(recipe.nutrition?.carbs) || 0,
          fat: Number(recipe.nutrition?.fat) || 0,
          fiber: Number(recipe.nutrition?.fiber) || 0,
        },
      };
    });

    console.log("✅ Successfully normalized all recipes");
    return normalizedRecipes;

  } catch (error: any) {
    console.error("❌ Error in generateRecipesFromIngredients:", error);
    
    // Provide more specific error messages
    if (error.message?.includes("API key") || error.message?.includes("not initialized")) {
      throw new Error(
        "Invalid or missing API key. Get one from: https://aistudio.google.com/app/apikeys"
      );
    }
    
    if (error.message?.includes("timeout")) {
      throw new Error("Request timed out. Please try again.");
    }
    
    if (error.message?.includes("quota") || error.message?.includes("rate limit")) {
      throw new Error("API quota exceeded. Please try again later.");
    }

    if (error.message?.includes("No working Gemini models")) {
      throw error;
    }

    // If it's already a formatted error, pass it through
    if (error.message?.includes("AI returned") || 
        error.message?.includes("malformed") ||
        error.message?.includes("didn't generate")) {
      throw error;
    }

    // Generic error
    throw new Error(`Failed to generate recipes: ${error.message || "Unknown error"}. Please try again.`);
  }
}

/**
 * Get intelligent ingredient substitutions
 */
export async function getIngredientSubstitutions(
  ingredient: string,
  dietaryRestrictions: string[] = [],
  recipeContext?: string
): Promise<IngredientSubstitution[]> {
  if (!API_KEY) {
    throw new Error("Gemini API key is not configured");
  }

  try {
    const model = await getModel();

    const prompt = `Suggest practical ingredient substitutions for cooking.

INGREDIENT: ${ingredient}
${dietaryRestrictions.length > 0 ? `DIETARY RESTRICTIONS: ${dietaryRestrictions.join(", ")}` : ""}
${recipeContext ? `RECIPE CONTEXT: ${recipeContext}` : ""}

Provide 3-5 practical substitutes that:
- Work well in cooking
- Are commonly available
- Maintain similar flavor/texture profiles
- Respect dietary restrictions if specified

Return ONLY valid JSON (no markdown, no explanations):
[
  {
    "substitute": "ingredient name",
    "reason": "why it works (1 sentence)",
    "ratio": "1:1 or specific ratio"
  }
]`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const jsonText = text.replace(/```json|```/g, "").trim();
    const jsonMatch = jsonText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("Failed to parse substitutions");

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Error getting substitutions:", error);
    throw new Error("Failed to get ingredient substitutions.");
  }
}

/**
 * Get personalized recipe recommendations
 */
export async function getPersonalizedRecommendations(
  ingredients: string[],
  userPreferences: {
    favoriteCuisines?: string[];
    dietaryRestrictions?: string[];
    dislikedIngredients?: string[];
    skillLevel?: string;
  }
): Promise<string> {
  if (!API_KEY) {
    throw new Error("Gemini API key is not configured");
  }

  try {
    const model = await getModel();

    const prompt = `As a culinary advisor, suggest recipe ideas based on:

AVAILABLE INGREDIENTS: ${ingredients.join(", ")}
${userPreferences.favoriteCuisines?.length ? `FAVORITE CUISINES: ${userPreferences.favoriteCuisines.join(", ")}` : ""}
${userPreferences.dietaryRestrictions?.length ? `DIETARY RESTRICTIONS: ${userPreferences.dietaryRestrictions.join(", ")}` : ""}
${userPreferences.dislikedIngredients?.length ? `AVOID: ${userPreferences.dislikedIngredients.join(", ")}` : ""}
${userPreferences.skillLevel ? `SKILL LEVEL: ${userPreferences.skillLevel}` : ""}

Provide 3 short recipe ideas (2-3 sentences each) that would suit these preferences.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Error getting recommendations:", error);
    throw new Error("Failed to get recommendations.");
  }
}

/**
 * Get recipe cooking tips
 */
export async function getRecipeTips(
  recipeName: string,
  difficulty: string,
  ingredients: string[]
): Promise<string[]> {
  if (!API_KEY) {
    throw new Error("Gemini API key is not configured");
  }

  try {
    const model = await getModel();

    const prompt = `Provide 3-5 practical cooking tips for this recipe:

RECIPE: ${recipeName}
DIFFICULTY: ${difficulty}
KEY INGREDIENTS: ${ingredients.slice(0, 5).join(", ")}

Give helpful, specific tips to help someone succeed with this recipe.
Return as a JSON array: ["Tip 1", "Tip 2", "Tip 3"]
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const jsonText = text.replace(/```json|```/g, "").trim();
    const jsonMatch = jsonText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    // fallback if plain text
    return text.split("\n").filter((line) => line.trim().length > 0).slice(0, 5);
  } catch (error) {
    console.error("Error getting recipe tips:", error);
    return [];
  }
}
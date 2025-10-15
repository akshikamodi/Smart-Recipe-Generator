import { useState, useEffect } from 'react';
import { Search, AlertCircle, Sparkles } from 'lucide-react';
import Hero from './components/Hero';
import IngredientInput from './components/IngredientInput';
import Filters from './components/Filters';
import RecipeCard from './components/RecipeCard';
import RecipeDetails from './components/RecipeDetails';
import LoadingAnimation from './components/LoadingAnimation';
import { supabase, Recipe, IngredientSubstitution } from './lib/supabase';
import { matchRecipes, RecipeMatch } from './utils/recipeMatchingAlgorithm';
import { seedDatabase } from './utils/seedDatabase';
import { generateRecipesFromIngredients, AIGeneratedRecipe } from './services/geminiService';

interface Filters {
  difficulty: string[];
  maxCookTime: number;
  dietaryTags: string[];
  cuisines: string[];
}

export default function App() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [filters, setFilters] = useState<Filters>({
    difficulty: [],
    maxCookTime: 120,
    dietaryTags: [],
    cuisines: []
  });
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [substitutions, setSubstitutions] = useState<IngredientSubstitution[]>([]);
  const [recipeMatches, setRecipeMatches] = useState<RecipeMatch[]>([]);
  const [aiGeneratedRecipes, setAiGeneratedRecipes] = useState<AIGeneratedRecipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeMatch | null>(null);
  const [selectedAIRecipe, setSelectedAIRecipe] = useState<AIGeneratedRecipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedRecipeIds, setSavedRecipeIds] = useState<Set<string>>(new Set());
  const [userRatings, setUserRatings] = useState<Map<string, number>>(new Map());
  const [showAIRecipes, setShowAIRecipes] = useState(false);
  const [userId] = useState<string>(() => {
    const stored = localStorage.getItem('userId');
    if (stored) return stored;
    const newId = crypto.randomUUID();
    localStorage.setItem('userId', newId);
    return newId;
  });

  useEffect(() => {
    loadInitialData();
    loadUserData();
  }, []);

  const loadInitialData = async () => {
    try {
      const { data: recipesData, error: recipesError } = await supabase
        .from('recipes')
        .select('*');

      if (recipesError) throw recipesError;

      if (!recipesData || recipesData.length === 0) {
        console.log('No recipes found, seeding database...');
        await seedDatabase();
        const { data: seededRecipes } = await supabase.from('recipes').select('*');
        setRecipes(seededRecipes || []);
      } else {
        setRecipes(recipesData);
      }

      const { data: substitutionsData } = await supabase
        .from('ingredient_substitutions')
        .select('*');

      setSubstitutions(substitutionsData || []);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load recipes. Please refresh the page.');
    }
  };

  const loadUserData = async () => {
    try {
      const { data: savedData } = await supabase
        .from('user_saved_recipes')
        .select('recipe_id')
        .eq('user_id', userId);

      if (savedData) {
        setSavedRecipeIds(new Set(savedData.map(item => item.recipe_id)));
      }

      const { data: ratingsData } = await supabase
        .from('user_recipe_ratings')
        .select('recipe_id, rating')
        .eq('user_id', userId);

      if (ratingsData) {
        const ratingsMap = new Map();
        ratingsData.forEach(item => ratingsMap.set(item.recipe_id, item.rating));
        setUserRatings(ratingsMap);
      }
    } catch (err) {
      console.error('Error loading user data:', err);
    }
  };

  const handleSearchRecipes = async () => {
    if (ingredients.length === 0) {
      setError('Please add at least one ingredient');
      return;
    }

    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    setShowAIRecipes(false);
    setAiGeneratedRecipes([]);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const matches = matchRecipes(ingredients, recipes, substitutions, {
        difficulty: filters.difficulty,
        maxCookTime: filters.maxCookTime,
        dietaryTags: filters.dietaryTags,
        cuisines: filters.cuisines,
        minMatchScore: 30
      });

      setRecipeMatches(matches);

      // If no matches found, offer to generate AI recipes
      if (matches.length === 0) {
        setError(
          'No recipes found in our database. Would you like us to generate custom recipes using AI?'
        );
      }
    } catch (err) {
      console.error('Error searching recipes:', err);
      setError('An error occurred while searching for recipes. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateAIRecipes = async () => {
  setIsGeneratingAI(true);
  setError(null);
  setAiGeneratedRecipes([]); // clear old results
  setShowAIRecipes(false);

  try {
    const generatedRecipes = await generateRecipesFromIngredients(
      ingredients,
      filters.dietaryTags,
      3
    );

    if (!generatedRecipes || generatedRecipes.length === 0) {
      throw new Error("No recipes were generated. Try adding more ingredients.");
    }

    setAiGeneratedRecipes(generatedRecipes);
    setShowAIRecipes(true);
  } catch (err: any) {
    console.error("❌ Error generating AI recipes:", err);

    const userMessage =
      err?.message?.includes("AI returned invalid JSON")
        ? "The AI response was incomplete. Please try again."
        : "Failed to generate recipes. Please check your API key or try again later.";

    setError(userMessage);
  } finally {
    setIsGeneratingAI(false);
  }
};


  const handleToggleSave = async (recipeId: string) => {
    try {
      if (savedRecipeIds.has(recipeId)) {
        await supabase
          .from('user_saved_recipes')
          .delete()
          .eq('user_id', userId)
          .eq('recipe_id', recipeId);

        setSavedRecipeIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(recipeId);
          return newSet;
        });
      } else {
        await supabase
          .from('user_saved_recipes')
          .insert({ user_id: userId, recipe_id: recipeId });

        setSavedRecipeIds(prev => new Set(prev).add(recipeId));
      }
    } catch (err) {
      console.error('Error toggling save:', err);
    }
  };

  const handleRateRecipe = async (recipeId: string, rating: number) => {
    try {
      const { error } = await supabase
        .from('user_recipe_ratings')
        .upsert({
          user_id: userId,
          recipe_id: recipeId,
          rating: rating,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      setUserRatings(prev => new Map(prev).set(recipeId, rating));

      const { data: updatedRecipe } = await supabase
        .from('recipes')
        .select('average_rating, rating_count')
        .eq('id', recipeId)
        .maybeSingle();

      if (updatedRecipe) {
        setRecipes(prev =>
          prev.map(r =>
            r.id === recipeId
              ? { ...r, average_rating: updatedRecipe.average_rating, rating_count: updatedRecipe.rating_count }
              : r
          )
        );
      }
    } catch (err) {
      console.error('Error rating recipe:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {(isLoading || isGeneratingAI) && <LoadingAnimation />}

      <Hero />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          <IngredientInput
            ingredients={ingredients}
            onIngredientsChange={setIngredients}
          />

          <Filters
            filters={filters}
            onFiltersChange={setFilters}
          />

          <div className="flex justify-center">
            <button
              onClick={handleSearchRecipes}
              disabled={ingredients.length === 0 || isLoading}
              className="px-8 py-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-3 font-semibold text-lg shadow-lg hover:shadow-xl"
            >
              <Search className="w-6 h-6" />
              Find Recipes
            </button>
          </div>

          {error && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-700">{error}</p>
              </div>

              {error.includes('generate custom recipes') && (
                <div className="flex justify-center">
                  <button
                    onClick={handleGenerateAIRecipes}
                    disabled={isGeneratingAI}
                    className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-3 font-semibold text-lg shadow-lg hover:shadow-xl"
                  >
                    <Sparkles className="w-6 h-6" />
                    {isGeneratingAI ? 'Generating...' : 'Generate AI Recipes'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Database Recipe Results */}
          {hasSearched && !isLoading && recipeMatches.length > 0 && !showAIRecipes && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-gray-800">
                  Found {recipeMatches.length} Recipe{recipeMatches.length !== 1 ? 's' : ''}
                </h2>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recipeMatches.map((match) => (
                  <RecipeCard
                    key={match.recipe.id}
                    recipeMatch={match}
                    onSelectRecipe={(recipe) => {
                      const fullMatch = recipeMatches.find(m => m.recipe.id === recipe.id);
                      if (fullMatch) setSelectedRecipe(fullMatch);
                    }}
                    isSaved={savedRecipeIds.has(match.recipe.id)}
                    onToggleSave={() => handleToggleSave(match.recipe.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* AI Generated Recipes */}
          {showAIRecipes && aiGeneratedRecipes.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <Sparkles className="w-8 h-8 text-purple-600" />
                <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  AI Generated Recipes ({aiGeneratedRecipes.length})
                </h2>
              </div>

              <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-xl">
                <p className="text-purple-800 text-sm">
                  These recipes were custom-generated by AI based on your ingredients. They're creative suggestions and may need adjustments based on your preferences.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {aiGeneratedRecipes.map((recipe, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectedAIRecipe(recipe)}
                    className="bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer hover:shadow-xl transition-shadow border-2 border-purple-200"
                  >
                    <div className="bg-gradient-to-br from-purple-500 to-pink-500 h-48 flex items-center justify-center">
                      <Sparkles className="w-16 h-16 text-white opacity-50" />
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{recipe.name}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{recipe.description}</p>
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                          {recipe.difficulty}
                        </span>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                          {recipe.prep_time + recipe.cook_time} min
                        </span>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                          {recipe.cuisine}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                          {recipe.ingredients.length} ingredients
                        </span>
                        <span className="text-sm font-semibold text-purple-600">
                          {recipe.nutrition.calories} cal
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-center">
                <button
                  onClick={handleSearchRecipes}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
                >
                  Back to Database Recipes
                </button>
              </div>
            </div>
          )}

          {hasSearched && !isLoading && recipeMatches.length === 0 && !showAIRecipes && !error && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🍳</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No Recipes Found</h3>
              <p className="text-gray-600">
                Try adjusting your filters or generating custom recipes with AI.
              </p>
            </div>
          )}

          {!hasSearched && (
            <div className="text-center py-16">
              <div className="text-7xl mb-4">👨‍🍳</div>
              <h3 className="text-3xl font-bold text-gray-800 mb-3">Ready to Cook?</h3>
              <p className="text-gray-600 text-lg">
                Add your ingredients above and click "Find Recipes" to get started!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Database Recipe Modal */}
      {selectedRecipe && (
        <RecipeDetails
          recipeMatch={selectedRecipe}
          onClose={() => setSelectedRecipe(null)}
          userRating={userRatings.get(selectedRecipe.recipe.id)}
          onRate={(rating) => handleRateRecipe(selectedRecipe.recipe.id, rating)}
          isSaved={savedRecipeIds.has(selectedRecipe.recipe.id)}
          onToggleSave={() => handleToggleSave(selectedRecipe.recipe.id)}
        />
      )}

      {/* AI Recipe Modal */}
      {selectedAIRecipe && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-8 h-8" />
                  <h2 className="text-2xl font-bold">{selectedAIRecipe.name}</h2>
                </div>
                <button
                  onClick={() => setSelectedAIRecipe(null)}
                  className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2"
                >
                  ✕
                </button>
              </div>
              <p className="mt-2 text-purple-100">{selectedAIRecipe.description}</p>
            </div>

            <div className="p-6 space-y-6">
              {/* Recipe Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-sm text-gray-600">Difficulty</div>
                  <div className="font-bold text-purple-600 capitalize">{selectedAIRecipe.difficulty}</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-sm text-gray-600">Prep Time</div>
                  <div className="font-bold text-blue-600">{selectedAIRecipe.prep_time} min</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-sm text-gray-600">Cook Time</div>
                  <div className="font-bold text-green-600">{selectedAIRecipe.cook_time} min</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-sm text-gray-600">Servings</div>
                  <div className="font-bold text-orange-600">{selectedAIRecipe.servings}</div>
                </div>
              </div>

              {/* Dietary Tags */}
              {selectedAIRecipe.dietary_tags.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Dietary Info</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedAIRecipe.dietary_tags.map((tag, idx) => (
                      <span key={idx} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium capitalize">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Nutrition */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3">Nutrition (per serving)</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-800">{selectedAIRecipe.nutrition.calories}</div>
                    <div className="text-xs text-gray-600">Calories</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-800">{selectedAIRecipe.nutrition.protein}g</div>
                    <div className="text-xs text-gray-600">Protein</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-800">{selectedAIRecipe.nutrition.carbs}g</div>
                    <div className="text-xs text-gray-600">Carbs</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-800">{selectedAIRecipe.nutrition.fat}g</div>
                    <div className="text-xs text-gray-600">Fat</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-800">{selectedAIRecipe.nutrition.fiber}g</div>
                    <div className="text-xs text-gray-600">Fiber</div>
                  </div>
                </div>
              </div>

              {/* Ingredients */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3">Ingredients</h3>
                <div className="space-y-2">
                  {selectedAIRecipe.ingredients.map((ing, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-2 h-2 bg-purple-500 rounded-full flex-shrink-0"></div>
                      <span className="font-medium text-gray-700 capitalize">{ing.name}</span>
                      <span className="text-gray-500 ml-auto">{ing.amount} {ing.unit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3">Instructions</h3>
                <div className="space-y-4">
                  {selectedAIRecipe.instructions.map((step, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-full flex items-center justify-center font-bold">
                        {idx + 1}
                      </div>
                      <p className="text-gray-700 pt-1">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Disclaimer */}
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> This recipe was generated by AI. Please review ingredients and instructions carefully before cooking. Adjust to your taste and dietary needs.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
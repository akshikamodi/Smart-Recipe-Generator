import { X, Clock, ChefHat, Users, Star, Heart, MinusCircle, PlusCircle } from 'lucide-react';
import { Recipe } from '../lib/supabase';
import { RecipeMatch } from '../utils/recipeMatchingAlgorithm';
import { useState } from 'react';
import { adjustServings } from '../utils/recipeMatchingAlgorithm';

interface RecipeDetailsProps {
  recipeMatch: RecipeMatch;
  onClose: () => void;
  userRating?: number;
  onRate?: (rating: number) => void;
  isSaved?: boolean;
  onToggleSave?: () => void;
}

export default function RecipeDetails({
  recipeMatch,
  onClose,
  userRating,
  onRate,
  isSaved,
  onToggleSave
}: RecipeDetailsProps) {
  const [servings, setServings] = useState(recipeMatch.recipe.servings);
  const [hoveredRating, setHoveredRating] = useState(0);

  const adjustedRecipe = servings !== recipeMatch.recipe.servings
    ? adjustServings(recipeMatch.recipe, servings)
    : recipeMatch.recipe;

  const { matchScore, matchedIngredients, missingIngredients, substitutionSuggestions } = recipeMatch;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden animate-fadeIn">
          <div className="relative h-64 md:h-96">
            <img
              src={adjustedRecipe.image_url}
              alt={adjustedRecipe.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

            <button
              onClick={onClose}
              className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-colors"
            >
              <X className="w-6 h-6 text-gray-700" />
            </button>

            <div className="absolute bottom-6 left-6 right-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                    {adjustedRecipe.name}
                  </h2>
                  <p className="text-emerald-200 text-lg">{adjustedRecipe.cuisine} Cuisine</p>
                </div>
                <div className="bg-emerald-500 text-white px-4 py-2 rounded-xl font-bold text-lg">
                  {matchScore}% Match
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <p className="text-gray-700 text-lg mb-6">{adjustedRecipe.description}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-emerald-50 rounded-xl p-4 text-center">
                <Clock className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <div className="text-sm text-gray-600">Prep Time</div>
                <div className="text-lg font-bold text-gray-800">{adjustedRecipe.prep_time} min</div>
              </div>
              <div className="bg-emerald-50 rounded-xl p-4 text-center">
                <Clock className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <div className="text-sm text-gray-600">Cook Time</div>
                <div className="text-lg font-bold text-gray-800">{adjustedRecipe.cook_time} min</div>
              </div>
              <div className="bg-emerald-50 rounded-xl p-4 text-center">
                <ChefHat className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <div className="text-sm text-gray-600">Difficulty</div>
                <div className="text-lg font-bold text-gray-800 capitalize">{adjustedRecipe.difficulty}</div>
              </div>
              <div className="bg-emerald-50 rounded-xl p-4 text-center">
                <Users className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <div className="text-sm text-gray-600">Servings</div>
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => setServings(Math.max(1, servings - 1))}
                    className="hover:bg-emerald-100 rounded-full p-1 transition-colors"
                  >
                    <MinusCircle className="w-5 h-5 text-emerald-600" />
                  </button>
                  <div className="text-lg font-bold text-gray-800">{servings}</div>
                  <button
                    onClick={() => setServings(servings + 1)}
                    className="hover:bg-emerald-100 rounded-full p-1 transition-colors"
                  >
                    <PlusCircle className="w-5 h-5 text-emerald-600" />
                  </button>
                </div>
              </div>
            </div>

            {adjustedRecipe.dietary_tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {adjustedRecipe.dietary_tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 bg-emerald-100 text-emerald-700 text-sm font-medium rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {onRate && (
              <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 rounded-xl">
                <div>
                  <div className="text-sm font-semibold text-gray-700">Rate this recipe</div>
                  {adjustedRecipe.rating_count > 0 && (
                    <div className="text-xs text-gray-600">
                      Average: {adjustedRecipe.average_rating.toFixed(1)} ({adjustedRecipe.rating_count} ratings)
                    </div>
                  )}
                </div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => onRate(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= (hoveredRating || userRating || 0)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {onToggleSave && (
              <button
                onClick={onToggleSave}
                className={`w-full py-3 rounded-xl font-semibold transition-colors mb-6 flex items-center justify-center gap-2 ${
                  isSaved
                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                    : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                }`}
              >
                <Heart className={`w-5 h-5 ${isSaved ? 'fill-red-700' : ''}`} />
                {isSaved ? 'Remove from Favorites' : 'Save to Favorites'}
              </button>
            )}

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Ingredients</h3>
                <ul className="space-y-2">
                  {adjustedRecipe.ingredients.map((ingredient, index) => {
                    const isMatched = matchedIngredients.some(m =>
                      m.toLowerCase().includes(ingredient.name.toLowerCase()) ||
                      ingredient.name.toLowerCase().includes(m.toLowerCase())
                    );
                    const isMissing = missingIngredients.some(m =>
                      m.toLowerCase().includes(ingredient.name.toLowerCase()) ||
                      ingredient.name.toLowerCase().includes(m.toLowerCase())
                    );
                    const substitution = substitutionSuggestions.find(s =>
                      s.missing.toLowerCase() === ingredient.name.toLowerCase()
                    );

                    return (
                      <li
                        key={index}
                        className={`flex items-start gap-3 p-3 rounded-lg ${
                          isMatched ? 'bg-emerald-50' : isMissing ? 'bg-amber-50' : 'bg-gray-50'
                        }`}
                      >
                        <span className="text-emerald-600 font-bold mt-0.5">•</span>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-800">
                              {ingredient.amount} {ingredient.unit} {ingredient.name}
                            </span>
                            {isMatched && (
                              <span className="text-xs text-emerald-600 font-semibold">✓ Have</span>
                            )}
                          </div>
                          {substitution && (
                            <div className="text-xs text-amber-700 mt-1">
                              Substitute with: {substitution.substitutes.join(' or ')}
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Nutrition (per serving)</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600">Calories</div>
                    <div className="text-2xl font-bold text-gray-800">{adjustedRecipe.nutrition.calories}</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600">Protein</div>
                    <div className="text-2xl font-bold text-gray-800">{adjustedRecipe.nutrition.protein}g</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600">Carbs</div>
                    <div className="text-2xl font-bold text-gray-800">{adjustedRecipe.nutrition.carbs}g</div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-600">Fat</div>
                    <div className="text-2xl font-bold text-gray-800">{adjustedRecipe.nutrition.fat}g</div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Instructions</h3>
              <ol className="space-y-4">
                {adjustedRecipe.instructions.map((instruction, index) => (
                  <li key={index} className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 pt-1">{instruction}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

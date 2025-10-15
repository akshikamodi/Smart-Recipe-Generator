import { Clock, ChefHat, Star, Heart, TrendingUp } from 'lucide-react';
import { Recipe } from '../lib/supabase';
import { RecipeMatch } from '../utils/recipeMatchingAlgorithm';

interface RecipeCardProps {
  recipeMatch: RecipeMatch;
  onSelectRecipe: (recipe: Recipe) => void;
  isSaved?: boolean;
  onToggleSave?: () => void;
}

export default function RecipeCard({ recipeMatch, onSelectRecipe, isSaved, onToggleSave }: RecipeCardProps) {
  const { recipe, matchScore, missingIngredients, substitutionSuggestions } = recipeMatch;

  return (
    <div
      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer group"
      onClick={() => onSelectRecipe(recipe)}
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={recipe.image_url}
          alt={recipe.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-emerald-600" />
          <span className="text-sm font-bold text-emerald-600">{matchScore}% Match</span>
        </div>
        {onToggleSave && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-colors"
          >
            <Heart className={`w-5 h-5 ${isSaved ? 'fill-red-500 text-red-500' : 'text-gray-700'}`} />
          </button>
        )}
      </div>

      <div className="p-5">
        <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-emerald-600 transition-colors">
          {recipe.name}
        </h3>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {recipe.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          <div className="flex items-center gap-1.5 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>{recipe.prep_time + recipe.cook_time} min</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-600">
            <ChefHat className="w-4 h-4" />
            <span className="capitalize">{recipe.difficulty}</span>
          </div>
          {recipe.average_rating > 0 && (
            <div className="flex items-center gap-1.5 text-sm text-gray-600">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>{recipe.average_rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        {recipe.dietary_tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {recipe.dietary_tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {missingIngredients.length > 0 && (
          <div className="border-t pt-4">
            <p className="text-xs font-semibold text-gray-700 mb-2">
              Missing: {missingIngredients.slice(0, 3).join(', ')}
              {missingIngredients.length > 3 && ` +${missingIngredients.length - 3} more`}
            </p>
            {substitutionSuggestions.length > 0 && (
              <p className="text-xs text-emerald-600 font-medium">
                ✓ {substitutionSuggestions.length} substitution{substitutionSuggestions.length > 1 ? 's' : ''} available
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

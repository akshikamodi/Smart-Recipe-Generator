import { useState } from 'react';
import { RefreshCw, Lightbulb, Loader2 } from 'lucide-react';
import { getIngredientSubstitutions, IngredientSubstitution } from '../services/geminiService';

interface SubstitutionHelperProps {
  ingredient: string;
  dietaryRestrictions?: string[];
  onSubstitute?: (newIngredient: string) => void;
}

export default function SubstitutionHelper({ 
  ingredient, 
  dietaryRestrictions = [],
  onSubstitute 
}: SubstitutionHelperProps) {
  const [substitutions, setSubstitutions] = useState<IngredientSubstitution[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleGetSubstitutions = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await getIngredientSubstitutions(ingredient, dietaryRestrictions);
      setSubstitutions(results);
      setIsOpen(true);
    } catch (err) {
      console.error('Error getting substitutions:', err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to get substitutions');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSubstitution = (substitute: string) => {
    if (onSubstitute) {
      onSubstitute(substitute);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={handleGetSubstitutions}
        disabled={isLoading}
        className="flex items-center gap-2 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium disabled:opacity-50"
        title="Find substitutions"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading...
          </>
        ) : (
          <>
            <RefreshCw className="w-4 h-4" />
            Substitutes
          </>
        )}
      </button>

      {isOpen && substitutions.length > 0 && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-purple-600" />
              <h4 className="font-bold text-gray-800">Substitutions for {ingredient}</h4>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="space-y-3">
            {substitutions.map((sub, idx) => (
              <div
                key={idx}
                className="p-3 bg-purple-50 rounded-lg hover:bg-purple-100 cursor-pointer transition-colors"
                onClick={() => handleSelectSubstitution(sub.substitute)}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-purple-800 capitalize">{sub.substitute}</span>
                  <span className="text-xs text-purple-600 font-medium">{sub.ratio}</span>
                </div>
                <p className="text-sm text-gray-600">{sub.reason}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Click a substitution to use it in your recipe
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-red-50 border border-red-200 rounded-lg p-3 z-50">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
    </div>
  );
}
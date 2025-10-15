import { Filter, ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface FiltersProps {
  filters: {
    difficulty: string[];
    maxCookTime: number;
    dietaryTags: string[];
    cuisines: string[];
  };
  onFiltersChange: (filters: any) => void;
}

export default function Filters({ filters, onFiltersChange }: FiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const difficulties = ['easy', 'medium', 'hard'];
  const dietaryOptions = ['vegetarian', 'vegan', 'gluten-free', 'keto'];
  const cuisineOptions = ['Italian', 'Mexican', 'Asian', 'Thai', 'American', 'Mediterranean', 'Indian', 'French', 'Japanese', 'Greek'];

  const toggleDifficulty = (difficulty: string) => {
    const newDifficulty = filters.difficulty.includes(difficulty)
      ? filters.difficulty.filter(d => d !== difficulty)
      : [...filters.difficulty, difficulty];
    onFiltersChange({ ...filters, difficulty: newDifficulty });
  };

  const toggleDietaryTag = (tag: string) => {
    const newTags = filters.dietaryTags.includes(tag)
      ? filters.dietaryTags.filter(t => t !== tag)
      : [...filters.dietaryTags, tag];
    onFiltersChange({ ...filters, dietaryTags: newTags });
  };

  const toggleCuisine = (cuisine: string) => {
    const newCuisines = filters.cuisines.includes(cuisine)
      ? filters.cuisines.filter(c => c !== cuisine)
      : [...filters.cuisines, cuisine];
    onFiltersChange({ ...filters, cuisines: newCuisines });
  };

  const handleCookTimeChange = (time: number) => {
    onFiltersChange({ ...filters, maxCookTime: time });
  };

  const clearFilters = () => {
    onFiltersChange({
      difficulty: [],
      maxCookTime: 120,
      dietaryTags: [],
      cuisines: []
    });
  };

  const activeFilterCount = filters.difficulty.length + filters.dietaryTags.length + filters.cuisines.length + (filters.maxCookTime < 120 ? 1 : 0);

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Filter className="w-5 h-5 text-emerald-600" />
          <h2 className="text-2xl font-bold text-gray-800">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="px-3 py-1 bg-emerald-600 text-white text-sm font-semibold rounded-full">
              {activeFilterCount}
            </span>
          )}
        </div>
        <ChevronDown className={`w-5 h-5 text-gray-600 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {isExpanded && (
        <div className="p-6 pt-0 space-y-6 border-t">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-700">Difficulty Level</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {difficulties.map((difficulty) => (
                <button
                  key={difficulty}
                  onClick={() => toggleDifficulty(difficulty)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    filters.difficulty.includes(difficulty)
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-700">Max Cooking Time</h3>
              <span className="text-sm font-medium text-emerald-600">
                {filters.maxCookTime >= 120 ? 'Any' : `${filters.maxCookTime} min`}
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="120"
              step="15"
              value={filters.maxCookTime}
              onChange={(e) => handleCookTimeChange(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>15 min</span>
              <span>120+ min</span>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Dietary Preferences</h3>
            <div className="flex flex-wrap gap-2">
              {dietaryOptions.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleDietaryTag(tag)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    filters.dietaryTags.includes(tag)
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tag.charAt(0).toUpperCase() + tag.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Cuisine Type</h3>
            <div className="flex flex-wrap gap-2">
              {cuisineOptions.map((cuisine) => (
                <button
                  key={cuisine}
                  onClick={() => toggleCuisine(cuisine)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    filters.cuisines.includes(cuisine)
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cuisine}
                </button>
              ))}
            </div>
          </div>

          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="w-full py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

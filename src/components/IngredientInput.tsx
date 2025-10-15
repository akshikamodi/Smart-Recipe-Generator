import { useState, useRef } from 'react';
import { Camera, Plus, X, Upload, AlertCircle } from 'lucide-react';
import { detectIngredientsFromImage, validateImageFile } from '../utils/imageRecognition';

interface IngredientInputProps {
  ingredients: string[];
  onIngredientsChange: (ingredients: string[]) => void;
}

export default function IngredientInput({ ingredients, onIngredientsChange }: IngredientInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddIngredient = () => {
    const trimmed = inputValue.trim();
    if (trimmed && !ingredients.includes(trimmed.toLowerCase())) {
      onIngredientsChange([...ingredients, trimmed.toLowerCase()]);
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddIngredient();
    }
  };

  const handleRemoveIngredient = (ingredient: string) => {
    onIngredientsChange(ingredients.filter(i => i !== ingredient));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setUploadError(validation.error || 'Invalid file');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const detectedIngredients = await detectIngredientsFromImage(file);

      if (detectedIngredients.length === 0) {
        setUploadError('No ingredients detected. Please try a different image or add ingredients manually.');
      } else {
        const newIngredients = detectedIngredients
          .filter(item => !ingredients.includes(item.label.toLowerCase()))
          .map(item => item.label.toLowerCase());

        onIngredientsChange([...ingredients, ...newIngredients]);
      }
    } catch (error) {
      console.error('Image recognition error:', error);
      if (error instanceof Error) {
        setUploadError(error.message);
      } else {
        setUploadError('Failed to detect ingredients. Please try again or add ingredients manually.');
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Enter Your Ingredients</h2>

      <div className="space-y-6">
        <div className="flex gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="e.g., chicken, tomatoes, garlic..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none transition-colors"
            />
          </div>
          <button
            onClick={handleAddIngredient}
            disabled={!inputValue.trim()}
            className="px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2 font-medium"
          >
            <Plus className="w-5 h-5" />
            Add
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-sm text-gray-500 font-medium">OR</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            className={`flex items-center justify-center gap-3 w-full px-6 py-4 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
              isUploading
                ? 'border-gray-300 bg-gray-50 cursor-wait'
                : 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100 hover:border-emerald-400'
            }`}
          >
            {isUploading ? (
              <>
                <Upload className="w-5 h-5 text-emerald-600 animate-bounce" />
                <span className="text-emerald-700 font-medium">Processing image...</span>
              </>
            ) : (
              <>
                <Camera className="w-5 h-5 text-emerald-600" />
                <span className="text-emerald-700 font-medium">Upload Ingredient Photo</span>
              </>
            )}
          </label>
        </div>

        {uploadError && (
          <div className="flex items-start gap-2 p-4 bg-red-50 border border-red-200 rounded-xl">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{uploadError}</p>
          </div>
        )}

        {ingredients.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              Your Ingredients ({ingredients.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {ingredients.map((ingredient) => (
                <div
                  key={ingredient}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-800 rounded-full font-medium"
                >
                  <span className="capitalize">{ingredient}</span>
                  <button
                    onClick={() => handleRemoveIngredient(ingredient)}
                    className="hover:bg-emerald-200 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

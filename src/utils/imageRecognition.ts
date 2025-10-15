// src/utils/imageRecognition.ts
// Updated to use Google Gemini Vision API

export interface DetectedIngredient {
  label: string;
  confidence: number;
}

// Get Gemini API key from environment variables
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

// Common ingredients mapping for consistency
const COMMON_INGREDIENTS_MAP: Record<string, string> = {
  'tomato': 'tomatoes',
  'potato': 'potatoes',
  'onion': 'onions',
  'carrot': 'carrots',
  'garlic': 'garlic',
  'bell pepper': 'bell peppers',
  'chicken': 'chicken',
  'beef': 'beef',
  'pork': 'pork',
  'fish': 'fish',
  'salmon': 'salmon',
  'egg': 'eggs',
  'cheese': 'cheese',
  'milk': 'milk',
  'butter': 'butter',
  'bread': 'bread',
  'rice': 'rice',
  'pasta': 'pasta',
  'lettuce': 'lettuce',
  'cucumber': 'cucumber',
  'avocado': 'avocado',
  'lemon': 'lemon',
  'lime': 'lime',
  'apple': 'apples',
  'banana': 'bananas',
  'orange': 'oranges',
  'strawberry': 'strawberries',
  'broccoli': 'broccoli',
  'spinach': 'spinach',
  'mushroom': 'mushrooms',
  'corn': 'corn',
  'beans': 'beans',
  'peas': 'peas',
  'basil': 'basil',
  'parsley': 'parsley',
  'cilantro': 'cilantro',
  'ginger': 'ginger',
  'green bean': 'green beans',
  'sweet potato': 'sweet potatoes',
  'zucchini': 'zucchini',
  'eggplant': 'eggplant',
  'cabbage': 'cabbage',
  'kale': 'kale',
  'cauliflower': 'cauliflower'
};

/**
 * Detects ingredients from an image using Google Gemini Vision API
 */
export async function detectIngredientsFromImage(
  imageFile: File
): Promise<DetectedIngredient[]> {
  // Check if API key is configured
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your .env file.');
  }

  try {
    // Convert image to base64
    const base64Image = await fileToBase64(imageFile);
    const mimeType = imageFile.type || 'image/jpeg';

    // Prepare the prompt for ingredient detection
    const prompt = `Analyze this image and identify all visible food ingredients (raw ingredients only, not prepared dishes).

Instructions:
1. List ONLY raw ingredients you can clearly see (vegetables, fruits, meats, dairy, grains, spices, etc.)
2. Do NOT include:
   - Prepared dishes or cooked meals
   - Utensils, plates, or containers
   - Generic terms like "food" or "meal"
3. Be specific when possible (e.g., "cherry tomatoes" instead of just "tomatoes")
4. Use common cooking names
5. Return ONLY a JSON array of ingredient names with confidence scores

Return format (JSON only, no other text):
[
  {"ingredient": "tomatoes", "confidence": 95},
  {"ingredient": "onions", "confidence": 88}
]`;

    // Call Gemini Vision API
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Image
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.4,
          topK: 32,
          topP: 1,
          maxOutputTokens: 2048,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      })
    });

    // Handle API errors
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Gemini API Error:', errorData);
      
      if (response.status === 429) {
        throw new Error('Too many requests. Please wait a moment and try again.');
      } else if (response.status === 401 || response.status === 403) {
        throw new Error('Invalid API key. Please check your configuration.');
      } else if (response.status === 400) {
        throw new Error('Invalid image. Please try a different photo.');
      } else {
        throw new Error(`API Error: ${response.status}`);
      }
    }

    const data = await response.json();

    // Extract text response from Gemini
    const textResponse = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!textResponse) {
      throw new Error('No response received from API');
    }

    // Parse the ingredients from response
    const detectedIngredients = parseGeminiResponse(textResponse);

    if (detectedIngredients.length === 0) {
      throw new Error('No ingredients detected in the image. Please try a clearer photo or add ingredients manually.');
    }

    // Apply ingredient mapping and sort by confidence
    return detectedIngredients
      .map(item => ({
        label: findIngredientMapping(item.label) || item.label,
        confidence: item.confidence
      }))
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 10); // Return top 10 ingredients

  } catch (error) {
    console.error('Error detecting ingredients:', error);
    
    if (error instanceof Error) {
      throw error;
    }
    
    throw new Error('Failed to detect ingredients. Please try again or add ingredients manually.');
  }
}

/**
 * Parses the Gemini API response to extract ingredients
 */
function parseGeminiResponse(text: string): DetectedIngredient[] {
  try {
    // Remove markdown code blocks if present
    let cleanText = text.trim();
    cleanText = cleanText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    
    // Try to find JSON array in the text
    const jsonMatch = cleanText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      cleanText = jsonMatch[0];
    }

    // Parse JSON
    const parsed = JSON.parse(cleanText);

    if (!Array.isArray(parsed)) {
      throw new Error('Response is not an array');
    }

    // Convert to DetectedIngredient objects
    const ingredients: DetectedIngredient[] = [];
    
    for (const item of parsed) {
      let label = '';
      let confidence = 85; // Default confidence

      // Handle different response formats
      if (typeof item === 'string') {
        label = item;
      } else if (typeof item === 'object' && item !== null) {
        label = item.ingredient || item.name || item.label || '';
        confidence = item.confidence || item.score || 85;
      }

      // Validate and add ingredient
      if (label && typeof label === 'string' && label.trim().length > 0) {
        ingredients.push({
          label: label.trim().toLowerCase(),
          confidence: Math.min(Math.max(confidence, 0), 100) // Clamp between 0-100
        });
      }
    }

    return ingredients;

  } catch (error) {
    console.error('Error parsing Gemini response:', error);
    
    // Fallback: try to extract ingredients from text
    const fallbackIngredients = extractIngredientsFromText(text);
    
    if (fallbackIngredients.length > 0) {
      return fallbackIngredients;
    }

    // If all parsing fails, return empty array
    return [];
  }
}

/**
 * Fallback method to extract ingredients from plain text
 */
function extractIngredientsFromText(text: string): DetectedIngredient[] {
  const ingredients: DetectedIngredient[] = [];
  const lines = text.split('\n');
  
  for (const line of lines) {
    // Remove bullets, numbers, quotes, and other formatting
    const cleaned = line
      .replace(/^[\d\-\*\•\.]+\s*/g, '')
      .replace(/["'\[\]{}]/g, '')
      .replace(/confidence:?\s*\d+/gi, '')
      .trim();
    
    if (cleaned && cleaned.length > 2 && cleaned.length < 50) {
      // Basic validation: should look like an ingredient name
      const looksLikeIngredient = /^[a-z\s\-]+$/i.test(cleaned);
      
      if (looksLikeIngredient) {
        // Check if it's a known ingredient or looks reasonable
        const knownIngredient = Object.values(COMMON_INGREDIENTS_MAP).includes(cleaned.toLowerCase());
        const seemsValid = cleaned.split(' ').length <= 4; // Not too many words
        
        if (knownIngredient || seemsValid) {
          ingredients.push({
            label: cleaned.toLowerCase(),
            confidence: 70 // Lower confidence for fallback method
          });
        }
      }
    }
  }
  
  return ingredients;
}

/**
 * Maps detected ingredient labels to standardized names
 */
function findIngredientMapping(label: string): string | null {
  const normalizedLabel = label.toLowerCase().trim();

  // Direct match in mapping
  if (COMMON_INGREDIENTS_MAP[normalizedLabel]) {
    return COMMON_INGREDIENTS_MAP[normalizedLabel];
  }

  // Partial match in mapping
  for (const [key, value] of Object.entries(COMMON_INGREDIENTS_MAP)) {
    if (normalizedLabel.includes(key) || key.includes(normalizedLabel)) {
      return value;
    }
  }

  // Handle common variations
  if (normalizedLabel.includes('meat') || normalizedLabel.includes('steak')) {
    return 'beef';
  }
  if (normalizedLabel.includes('poultry') || normalizedLabel.includes('chicken breast')) {
    return 'chicken';
  }
  if (normalizedLabel.includes('shrimp') || normalizedLabel.includes('prawn')) {
    return 'shrimp';
  }

  // Don't return generic terms
  if (normalizedLabel.includes('vegetable') || 
      normalizedLabel.includes('veggies') ||
      normalizedLabel === 'food' ||
      normalizedLabel === 'meal') {
    return null;
  }

  // Return as-is if it looks like a valid ingredient
  return normalizedLabel;
}

/**
 * Converts file to base64 string for API
 */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64Data = reader.result.split(',')[1];
        resolve(base64Data);
      } else {
        reject(new Error('Failed to convert file to base64'));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Validates image file before upload
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB (Gemini has size limits)

  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Please upload a valid image file (JPEG, PNG, or WebP)'
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'Image size must be less than 5MB'
    };
  }

  return { valid: true };
}
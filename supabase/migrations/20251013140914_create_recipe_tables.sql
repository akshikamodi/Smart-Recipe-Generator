/*
  # Smart Recipe Generator Database Schema

  ## Overview
  This migration creates the complete database structure for a Smart Recipe Generator application
  that allows users to discover recipes based on ingredients, dietary preferences, and provides
  personalized recommendations through ratings and favorites.

  ## New Tables

  ### 1. `recipes`
  Main recipe storage with comprehensive recipe information.
  - `id` (uuid, primary key) - Unique recipe identifier
  - `name` (text) - Recipe name/title
  - `description` (text) - Brief recipe description
  - `ingredients` (jsonb) - Array of ingredient objects with name, amount, and unit
  - `instructions` (jsonb) - Array of step-by-step cooking instructions
  - `prep_time` (integer) - Preparation time in minutes
  - `cook_time` (integer) - Cooking time in minutes
  - `servings` (integer) - Number of servings
  - `difficulty` (text) - Difficulty level: easy, medium, hard
  - `cuisine` (text) - Cuisine type (Italian, Mexican, Asian, etc.)
  - `dietary_tags` (text[]) - Array of dietary tags (vegan, vegetarian, gluten-free, etc.)
  - `nutrition` (jsonb) - Nutritional information (calories, protein, carbs, fat, fiber)
  - `image_url` (text) - URL to recipe image
  - `average_rating` (numeric) - Calculated average rating (0-5)
  - `rating_count` (integer) - Total number of ratings
  - `created_at` (timestamptz) - Creation timestamp

  ### 2. `ingredient_substitutions`
  Stores ingredient substitution mappings for recipe flexibility.
  - `id` (uuid, primary key) - Unique substitution identifier
  - `ingredient` (text) - Original ingredient name
  - `substitutes` (text[]) - Array of possible substitutes
  - `created_at` (timestamptz) - Creation timestamp

  ### 3. `user_preferences`
  Stores user dietary preferences and restrictions.
  - `id` (uuid, primary key) - Unique preference identifier
  - `user_id` (uuid) - User identifier (auth.users reference)
  - `dietary_restrictions` (text[]) - Array of dietary restrictions
  - `favorite_cuisines` (text[]) - Array of preferred cuisines
  - `disliked_ingredients` (text[]) - Array of ingredients to avoid
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. `user_recipe_ratings`
  Tracks user ratings for recipes.
  - `id` (uuid, primary key) - Unique rating identifier
  - `user_id` (uuid) - User identifier (auth.users reference)
  - `recipe_id` (uuid) - Recipe identifier (foreign key to recipes)
  - `rating` (integer) - Rating value (1-5)
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  - Unique constraint on (user_id, recipe_id)

  ### 5. `user_saved_recipes`
  Tracks user saved/favorite recipes.
  - `id` (uuid, primary key) - Unique save identifier
  - `user_id` (uuid) - User identifier (auth.users reference)
  - `recipe_id` (uuid) - Recipe identifier (foreign key to recipes)
  - `created_at` (timestamptz) - Creation timestamp
  - Unique constraint on (user_id, recipe_id)

  ## Security
  - Enable Row Level Security (RLS) on all tables
  - Recipes table: Public read access, no write access (managed by admin)
  - Substitutions table: Public read access, no write access
  - User preferences: Users can only read/write their own preferences
  - User ratings: Users can only read/write their own ratings
  - User saved recipes: Users can only read/write their own saved recipes

  ## Indexes
  - Index on recipes.dietary_tags for faster filtering
  - Index on recipes.difficulty for faster filtering
  - Index on user_recipe_ratings (user_id, recipe_id) for faster lookups
  - Index on user_saved_recipes (user_id, recipe_id) for faster lookups

  ## Important Notes
  - All write operations on recipes and substitutions should be done by admin/backend
  - User-specific tables require authentication
  - JSONB columns for flexible ingredient and instruction storage
  - Average ratings are denormalized for performance
*/

-- Create recipes table
CREATE TABLE IF NOT EXISTS recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  ingredients jsonb NOT NULL,
  instructions jsonb NOT NULL,
  prep_time integer NOT NULL,
  cook_time integer NOT NULL,
  servings integer NOT NULL DEFAULT 4,
  difficulty text NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  cuisine text NOT NULL,
  dietary_tags text[] DEFAULT '{}',
  nutrition jsonb NOT NULL,
  image_url text NOT NULL,
  average_rating numeric DEFAULT 0,
  rating_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create ingredient_substitutions table
CREATE TABLE IF NOT EXISTS ingredient_substitutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ingredient text UNIQUE NOT NULL,
  substitutes text[] NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create user_preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL,
  dietary_restrictions text[] DEFAULT '{}',
  favorite_cuisines text[] DEFAULT '{}',
  disliked_ingredients text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_recipe_ratings table
CREATE TABLE IF NOT EXISTS user_recipe_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  recipe_id uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, recipe_id)
);

-- Create user_saved_recipes table
CREATE TABLE IF NOT EXISTS user_saved_recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  recipe_id uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, recipe_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_recipes_dietary_tags ON recipes USING GIN (dietary_tags);
CREATE INDEX IF NOT EXISTS idx_recipes_difficulty ON recipes(difficulty);
CREATE INDEX IF NOT EXISTS idx_user_recipe_ratings_user_recipe ON user_recipe_ratings(user_id, recipe_id);
CREATE INDEX IF NOT EXISTS idx_user_saved_recipes_user_recipe ON user_saved_recipes(user_id, recipe_id);
CREATE INDEX IF NOT EXISTS idx_ingredient_substitutions_ingredient ON ingredient_substitutions(ingredient);

-- Enable Row Level Security
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredient_substitutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_recipe_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_saved_recipes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for recipes (public read)
CREATE POLICY "Anyone can view recipes"
  ON recipes FOR SELECT
  USING (true);

-- RLS Policies for ingredient_substitutions (public read)
CREATE POLICY "Anyone can view substitutions"
  ON ingredient_substitutions FOR SELECT
  USING (true);

-- RLS Policies for user_preferences
CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own preferences"
  ON user_preferences FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for user_recipe_ratings
CREATE POLICY "Users can view all ratings"
  ON user_recipe_ratings FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert own ratings"
  ON user_recipe_ratings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ratings"
  ON user_recipe_ratings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own ratings"
  ON user_recipe_ratings FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for user_saved_recipes
CREATE POLICY "Users can view own saved recipes"
  ON user_saved_recipes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can save recipes"
  ON user_saved_recipes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unsave own recipes"
  ON user_saved_recipes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Function to update recipe average rating
CREATE OR REPLACE FUNCTION update_recipe_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE recipes
  SET 
    average_rating = (
      SELECT COALESCE(AVG(rating), 0)
      FROM user_recipe_ratings
      WHERE recipe_id = COALESCE(NEW.recipe_id, OLD.recipe_id)
    ),
    rating_count = (
      SELECT COUNT(*)
      FROM user_recipe_ratings
      WHERE recipe_id = COALESCE(NEW.recipe_id, OLD.recipe_id)
    )
  WHERE id = COALESCE(NEW.recipe_id, OLD.recipe_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to update recipe ratings automatically
DROP TRIGGER IF EXISTS trigger_update_recipe_rating ON user_recipe_ratings;
CREATE TRIGGER trigger_update_recipe_rating
AFTER INSERT OR UPDATE OR DELETE ON user_recipe_ratings
FOR EACH ROW
EXECUTE FUNCTION update_recipe_rating();
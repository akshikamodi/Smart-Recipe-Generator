import { supabase } from '../lib/supabase';

const recipes = [
  {
    name: 'Classic Margherita Pizza',
    description: 'Traditional Italian pizza with fresh mozzarella, basil, and tomato sauce',
    ingredients: [
      { name: 'pizza dough', amount: '1', unit: 'lb' },
      { name: 'tomato sauce', amount: '1', unit: 'cup' },
      { name: 'mozzarella cheese', amount: '8', unit: 'oz' },
      { name: 'fresh basil', amount: '10', unit: 'leaves' },
      { name: 'olive oil', amount: '2', unit: 'tbsp' },
      { name: 'garlic', amount: '2', unit: 'cloves' }
    ],
    instructions: [
      'Preheat oven to 475°F (245°C)',
      'Roll out pizza dough on a floured surface',
      'Spread tomato sauce evenly over the dough',
      'Tear mozzarella and distribute over sauce',
      'Drizzle with olive oil and add minced garlic',
      'Bake for 12-15 minutes until crust is golden',
      'Top with fresh basil leaves before serving'
    ],
    prep_time: 15,
    cook_time: 15,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'Italian',
    dietary_tags: ['vegetarian'],
    nutrition: { calories: 285, protein: 12, carbs: 35, fat: 10, fiber: 2 },
    image_url: 'https://images.pexels.com/photos/1146760/pexels-photo-1146760.jpeg'
  },
  {
    name: 'Chicken Stir-Fry',
    description: 'Quick and healthy Asian-inspired chicken with colorful vegetables',
    ingredients: [
      { name: 'chicken breast', amount: '1', unit: 'lb' },
      { name: 'bell peppers', amount: '2', unit: 'cups' },
      { name: 'broccoli', amount: '2', unit: 'cups' },
      { name: 'soy sauce', amount: '3', unit: 'tbsp' },
      { name: 'ginger', amount: '1', unit: 'tbsp' },
      { name: 'garlic', amount: '3', unit: 'cloves' },
      { name: 'sesame oil', amount: '1', unit: 'tbsp' },
      { name: 'cornstarch', amount: '1', unit: 'tbsp' }
    ],
    instructions: [
      'Cut chicken into bite-sized pieces',
      'Mix soy sauce, cornstarch, and sesame oil for marinade',
      'Marinate chicken for 10 minutes',
      'Heat wok or large pan over high heat',
      'Stir-fry chicken until cooked through, about 5 minutes',
      'Add vegetables, ginger, and garlic',
      'Stir-fry for 3-4 minutes until vegetables are tender-crisp',
      'Serve immediately over rice'
    ],
    prep_time: 15,
    cook_time: 10,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'Asian',
    dietary_tags: ['gluten-free'],
    nutrition: { calories: 245, protein: 28, carbs: 12, fat: 9, fiber: 3 },
    image_url: 'https://images.pexels.com/photos/2347311/pexels-photo-2347311.jpeg'
  },
  {
    name: 'Vegetarian Tacos',
    description: 'Flavorful Mexican tacos loaded with black beans and fresh toppings',
    ingredients: [
      { name: 'black beans', amount: '2', unit: 'cans' },
      { name: 'corn tortillas', amount: '8', unit: 'pieces' },
      { name: 'avocado', amount: '2', unit: 'pieces' },
      { name: 'tomatoes', amount: '2', unit: 'cups' },
      { name: 'lettuce', amount: '2', unit: 'cups' },
      { name: 'lime', amount: '2', unit: 'pieces' },
      { name: 'cumin', amount: '1', unit: 'tsp' },
      { name: 'cilantro', amount: '0.5', unit: 'cup' }
    ],
    instructions: [
      'Drain and rinse black beans',
      'Heat beans with cumin in a pan',
      'Warm tortillas in a dry skillet',
      'Dice tomatoes and slice avocado',
      'Chop lettuce and cilantro',
      'Fill tortillas with beans',
      'Top with vegetables, avocado, and cilantro',
      'Squeeze lime juice over tacos before serving'
    ],
    prep_time: 10,
    cook_time: 10,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'Mexican',
    dietary_tags: ['vegetarian', 'vegan'],
    nutrition: { calories: 320, protein: 12, carbs: 48, fat: 10, fiber: 12 },
    image_url: 'https://images.pexels.com/photos/4958792/pexels-photo-4958792.jpeg'
  },
  {
    name: 'Spaghetti Carbonara',
    description: 'Creamy Italian pasta with pancetta, eggs, and parmesan',
    ingredients: [
      { name: 'spaghetti', amount: '1', unit: 'lb' },
      { name: 'pancetta', amount: '6', unit: 'oz' },
      { name: 'eggs', amount: '4', unit: 'pieces' },
      { name: 'parmesan cheese', amount: '1', unit: 'cup' },
      { name: 'black pepper', amount: '1', unit: 'tsp' },
      { name: 'garlic', amount: '2', unit: 'cloves' }
    ],
    instructions: [
      'Cook spaghetti according to package directions',
      'Dice pancetta and cook until crispy',
      'Whisk eggs with parmesan and black pepper',
      'Reserve 1 cup pasta water before draining',
      'Add hot pasta to pancetta pan',
      'Remove from heat and quickly stir in egg mixture',
      'Add pasta water to create creamy sauce',
      'Serve immediately with extra parmesan'
    ],
    prep_time: 10,
    cook_time: 20,
    servings: 4,
    difficulty: 'medium',
    cuisine: 'Italian',
    dietary_tags: [],
    nutrition: { calories: 520, protein: 24, carbs: 58, fat: 20, fiber: 3 },
    image_url: 'https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg'
  },
  {
    name: 'Grilled Salmon with Lemon',
    description: 'Healthy and delicious grilled salmon with fresh herbs',
    ingredients: [
      { name: 'salmon fillets', amount: '4', unit: 'pieces' },
      { name: 'lemon', amount: '2', unit: 'pieces' },
      { name: 'olive oil', amount: '2', unit: 'tbsp' },
      { name: 'dill', amount: '2', unit: 'tbsp' },
      { name: 'garlic', amount: '3', unit: 'cloves' },
      { name: 'salt', amount: '1', unit: 'tsp' },
      { name: 'black pepper', amount: '0.5', unit: 'tsp' }
    ],
    instructions: [
      'Preheat grill to medium-high heat',
      'Mix olive oil, lemon juice, minced garlic, and dill',
      'Season salmon with salt and pepper',
      'Brush salmon with herb mixture',
      'Grill salmon skin-side down for 4-5 minutes',
      'Flip and grill for another 3-4 minutes',
      'Salmon should flake easily when done',
      'Serve with lemon wedges'
    ],
    prep_time: 10,
    cook_time: 10,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'American',
    dietary_tags: ['gluten-free', 'keto'],
    nutrition: { calories: 280, protein: 34, carbs: 2, fat: 15, fiber: 0 },
    image_url: 'https://images.pexels.com/photos/3298685/pexels-photo-3298685.jpeg'
  },
  {
    name: 'Thai Green Curry',
    description: 'Aromatic and spicy Thai curry with coconut milk and vegetables',
    ingredients: [
      { name: 'chicken thighs', amount: '1.5', unit: 'lbs' },
      { name: 'coconut milk', amount: '2', unit: 'cans' },
      { name: 'green curry paste', amount: '3', unit: 'tbsp' },
      { name: 'bell peppers', amount: '2', unit: 'cups' },
      { name: 'bamboo shoots', amount: '1', unit: 'cup' },
      { name: 'thai basil', amount: '1', unit: 'cup' },
      { name: 'fish sauce', amount: '2', unit: 'tbsp' },
      { name: 'brown sugar', amount: '1', unit: 'tbsp' }
    ],
    instructions: [
      'Cut chicken into bite-sized pieces',
      'Heat 1/2 can coconut milk in a large pot',
      'Add curry paste and stir until fragrant',
      'Add chicken and cook for 5 minutes',
      'Pour in remaining coconut milk',
      'Add vegetables and simmer for 10 minutes',
      'Season with fish sauce and brown sugar',
      'Stir in thai basil before serving with rice'
    ],
    prep_time: 15,
    cook_time: 25,
    servings: 4,
    difficulty: 'medium',
    cuisine: 'Thai',
    dietary_tags: ['gluten-free'],
    nutrition: { calories: 420, protein: 32, carbs: 18, fat: 26, fiber: 3 },
    image_url: 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg'
  },
  {
    name: 'Quinoa Buddha Bowl',
    description: 'Nutritious bowl with quinoa, roasted vegetables, and tahini dressing',
    ingredients: [
      { name: 'quinoa', amount: '1.5', unit: 'cups' },
      { name: 'sweet potato', amount: '2', unit: 'cups' },
      { name: 'chickpeas', amount: '1', unit: 'can' },
      { name: 'kale', amount: '2', unit: 'cups' },
      { name: 'avocado', amount: '2', unit: 'pieces' },
      { name: 'tahini', amount: '0.25', unit: 'cup' },
      { name: 'lemon juice', amount: '3', unit: 'tbsp' },
      { name: 'olive oil', amount: '2', unit: 'tbsp' }
    ],
    instructions: [
      'Cook quinoa according to package directions',
      'Cube sweet potato and toss with olive oil',
      'Roast sweet potato at 400°F for 25 minutes',
      'Drain and roast chickpeas until crispy',
      'Massage kale with a bit of olive oil',
      'Make tahini dressing with lemon juice and water',
      'Arrange quinoa, vegetables, and chickpeas in bowls',
      'Top with sliced avocado and drizzle with dressing'
    ],
    prep_time: 15,
    cook_time: 30,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'Mediterranean',
    dietary_tags: ['vegetarian', 'vegan', 'gluten-free'],
    nutrition: { calories: 485, protein: 16, carbs: 62, fat: 20, fiber: 14 },
    image_url: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'
  },
  {
    name: 'Beef Tacos',
    description: 'Classic Mexican ground beef tacos with all the fixings',
    ingredients: [
      { name: 'ground beef', amount: '1', unit: 'lb' },
      { name: 'taco seasoning', amount: '2', unit: 'tbsp' },
      { name: 'taco shells', amount: '12', unit: 'pieces' },
      { name: 'cheddar cheese', amount: '1', unit: 'cup' },
      { name: 'lettuce', amount: '2', unit: 'cups' },
      { name: 'tomatoes', amount: '1', unit: 'cup' },
      { name: 'sour cream', amount: '0.5', unit: 'cup' },
      { name: 'salsa', amount: '1', unit: 'cup' }
    ],
    instructions: [
      'Brown ground beef in a large skillet',
      'Drain excess fat from beef',
      'Add taco seasoning and water, simmer 5 minutes',
      'Warm taco shells in oven',
      'Shred lettuce and dice tomatoes',
      'Grate cheddar cheese',
      'Fill taco shells with seasoned beef',
      'Top with cheese, lettuce, tomatoes, sour cream, and salsa'
    ],
    prep_time: 10,
    cook_time: 15,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'Mexican',
    dietary_tags: [],
    nutrition: { calories: 380, protein: 22, carbs: 28, fat: 20, fiber: 4 },
    image_url: 'https://images.pexels.com/photos/4958792/pexels-photo-4958792.jpeg'
  },
  {
    name: 'Mushroom Risotto',
    description: 'Creamy Italian rice dish with mushrooms and parmesan',
    ingredients: [
      { name: 'arborio rice', amount: '1.5', unit: 'cups' },
      { name: 'mushrooms', amount: '1', unit: 'lb' },
      { name: 'vegetable broth', amount: '6', unit: 'cups' },
      { name: 'white wine', amount: '0.5', unit: 'cup' },
      { name: 'parmesan cheese', amount: '1', unit: 'cup' },
      { name: 'butter', amount: '4', unit: 'tbsp' },
      { name: 'onion', amount: '1', unit: 'piece' },
      { name: 'garlic', amount: '3', unit: 'cloves' }
    ],
    instructions: [
      'Heat broth in a separate pot and keep warm',
      'Sauté sliced mushrooms in butter until golden',
      'In another pot, sauté diced onion and garlic',
      'Add rice and toast for 2 minutes',
      'Pour in white wine and stir until absorbed',
      'Add broth one ladle at a time, stirring constantly',
      'Continue until rice is creamy and al dente, about 20 minutes',
      'Stir in mushrooms, butter, and parmesan before serving'
    ],
    prep_time: 10,
    cook_time: 35,
    servings: 4,
    difficulty: 'medium',
    cuisine: 'Italian',
    dietary_tags: ['vegetarian', 'gluten-free'],
    nutrition: { calories: 420, protein: 14, carbs: 58, fat: 14, fiber: 3 },
    image_url: 'https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg'
  },
  {
    name: 'Greek Salad',
    description: 'Fresh Mediterranean salad with feta cheese and olives',
    ingredients: [
      { name: 'cucumbers', amount: '2', unit: 'cups' },
      { name: 'tomatoes', amount: '3', unit: 'cups' },
      { name: 'red onion', amount: '0.5', unit: 'cup' },
      { name: 'feta cheese', amount: '1', unit: 'cup' },
      { name: 'kalamata olives', amount: '0.5', unit: 'cup' },
      { name: 'olive oil', amount: '0.25', unit: 'cup' },
      { name: 'lemon juice', amount: '2', unit: 'tbsp' },
      { name: 'oregano', amount: '1', unit: 'tsp' }
    ],
    instructions: [
      'Chop cucumbers and tomatoes into bite-sized pieces',
      'Thinly slice red onion',
      'Combine vegetables in a large bowl',
      'Add crumbled feta cheese and olives',
      'Whisk together olive oil, lemon juice, and oregano',
      'Pour dressing over salad',
      'Toss gently to combine',
      'Serve immediately or chill for 30 minutes'
    ],
    prep_time: 15,
    cook_time: 0,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'Greek',
    dietary_tags: ['vegetarian', 'gluten-free'],
    nutrition: { calories: 220, protein: 7, carbs: 12, fat: 17, fiber: 3 },
    image_url: 'https://images.pexels.com/photos/1211887/pexels-photo-1211887.jpeg'
  },
  {
    name: 'Chicken Curry',
    description: 'Rich and flavorful Indian curry with tender chicken',
    ingredients: [
      { name: 'chicken thighs', amount: '2', unit: 'lbs' },
      { name: 'curry powder', amount: '3', unit: 'tbsp' },
      { name: 'coconut milk', amount: '1', unit: 'can' },
      { name: 'tomatoes', amount: '2', unit: 'cups' },
      { name: 'onion', amount: '1', unit: 'piece' },
      { name: 'ginger', amount: '2', unit: 'tbsp' },
      { name: 'garlic', amount: '4', unit: 'cloves' },
      { name: 'cilantro', amount: '0.5', unit: 'cup' }
    ],
    instructions: [
      'Cut chicken into bite-sized pieces',
      'Sauté diced onion, ginger, and garlic until fragrant',
      'Add curry powder and toast for 1 minute',
      'Add chicken and brown on all sides',
      'Pour in coconut milk and diced tomatoes',
      'Simmer for 20 minutes until chicken is cooked through',
      'Season with salt to taste',
      'Garnish with cilantro and serve with rice or naan'
    ],
    prep_time: 15,
    cook_time: 30,
    servings: 6,
    difficulty: 'medium',
    cuisine: 'Indian',
    dietary_tags: ['gluten-free'],
    nutrition: { calories: 385, protein: 28, carbs: 14, fat: 24, fiber: 3 },
    image_url: 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg'
  },
  {
    name: 'Caprese Salad',
    description: 'Simple Italian salad with fresh mozzarella, tomatoes, and basil',
    ingredients: [
      { name: 'tomatoes', amount: '4', unit: 'pieces' },
      { name: 'fresh mozzarella', amount: '1', unit: 'lb' },
      { name: 'fresh basil', amount: '1', unit: 'cup' },
      { name: 'olive oil', amount: '0.25', unit: 'cup' },
      { name: 'balsamic vinegar', amount: '2', unit: 'tbsp' },
      { name: 'salt', amount: '1', unit: 'tsp' },
      { name: 'black pepper', amount: '0.5', unit: 'tsp' }
    ],
    instructions: [
      'Slice tomatoes and mozzarella into 1/4 inch rounds',
      'Arrange tomato and mozzarella slices alternating on a platter',
      'Tuck fresh basil leaves between slices',
      'Drizzle with olive oil and balsamic vinegar',
      'Season with salt and black pepper',
      'Let sit for 10 minutes to allow flavors to meld',
      'Serve at room temperature'
    ],
    prep_time: 10,
    cook_time: 0,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'Italian',
    dietary_tags: ['vegetarian', 'gluten-free'],
    nutrition: { calories: 280, protein: 16, carbs: 8, fat: 20, fiber: 2 },
    image_url: 'https://images.pexels.com/photos/1211887/pexels-photo-1211887.jpeg'
  },
  {
    name: 'Shrimp Scampi',
    description: 'Garlicky shrimp in white wine butter sauce',
    ingredients: [
      { name: 'shrimp', amount: '1.5', unit: 'lbs' },
      { name: 'linguine', amount: '1', unit: 'lb' },
      { name: 'garlic', amount: '6', unit: 'cloves' },
      { name: 'white wine', amount: '0.5', unit: 'cup' },
      { name: 'butter', amount: '4', unit: 'tbsp' },
      { name: 'lemon juice', amount: '3', unit: 'tbsp' },
      { name: 'parsley', amount: '0.5', unit: 'cup' },
      { name: 'red pepper flakes', amount: '0.5', unit: 'tsp' }
    ],
    instructions: [
      'Cook linguine according to package directions',
      'Peel and devein shrimp if needed',
      'Melt butter in a large skillet over medium heat',
      'Add minced garlic and red pepper flakes',
      'Add shrimp and cook until pink, about 3 minutes per side',
      'Pour in white wine and lemon juice',
      'Simmer for 2 minutes to reduce sauce slightly',
      'Toss with cooked pasta and garnish with parsley'
    ],
    prep_time: 15,
    cook_time: 15,
    servings: 4,
    difficulty: 'medium',
    cuisine: 'Italian',
    dietary_tags: [],
    nutrition: { calories: 520, protein: 38, carbs: 52, fat: 14, fiber: 3 },
    image_url: 'https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg'
  },
  {
    name: 'Vegetable Pad Thai',
    description: 'Classic Thai noodle dish with tofu and vegetables',
    ingredients: [
      { name: 'rice noodles', amount: '8', unit: 'oz' },
      { name: 'tofu', amount: '14', unit: 'oz' },
      { name: 'bean sprouts', amount: '2', unit: 'cups' },
      { name: 'carrots', amount: '1', unit: 'cup' },
      { name: 'peanuts', amount: '0.5', unit: 'cup' },
      { name: 'tamarind paste', amount: '2', unit: 'tbsp' },
      { name: 'soy sauce', amount: '3', unit: 'tbsp' },
      { name: 'lime', amount: '2', unit: 'pieces' }
    ],
    instructions: [
      'Soak rice noodles in warm water for 30 minutes',
      'Press and cube tofu, then pan-fry until golden',
      'Mix tamarind paste, soy sauce, and sugar for sauce',
      'Julienne carrots into thin strips',
      'Heat wok or large pan over high heat',
      'Stir-fry tofu and vegetables for 3 minutes',
      'Add drained noodles and sauce, toss to combine',
      'Serve with bean sprouts, peanuts, and lime wedges'
    ],
    prep_time: 35,
    cook_time: 15,
    servings: 4,
    difficulty: 'medium',
    cuisine: 'Thai',
    dietary_tags: ['vegetarian', 'vegan'],
    nutrition: { calories: 420, protein: 18, carbs: 58, fat: 14, fiber: 5 },
    image_url: 'https://images.pexels.com/photos/2347311/pexels-photo-2347311.jpeg'
  },
  {
    name: 'French Onion Soup',
    description: 'Classic French soup with caramelized onions and melted cheese',
    ingredients: [
      { name: 'onions', amount: '4', unit: 'lbs' },
      { name: 'beef broth', amount: '8', unit: 'cups' },
      { name: 'butter', amount: '4', unit: 'tbsp' },
      { name: 'white wine', amount: '0.5', unit: 'cup' },
      { name: 'gruyere cheese', amount: '2', unit: 'cups' },
      { name: 'baguette', amount: '1', unit: 'piece' },
      { name: 'thyme', amount: '2', unit: 'tsp' },
      { name: 'bay leaves', amount: '2', unit: 'pieces' }
    ],
    instructions: [
      'Slice onions thinly',
      'Melt butter in a large pot over medium-low heat',
      'Add onions and cook slowly for 45 minutes, stirring occasionally',
      'Add thyme and cook until onions are deeply caramelized',
      'Pour in white wine and deglaze the pot',
      'Add beef broth and bay leaves, simmer 30 minutes',
      'Slice baguette and toast until crispy',
      'Ladle soup into bowls, top with bread and gruyere, broil until melted'
    ],
    prep_time: 15,
    cook_time: 90,
    servings: 6,
    difficulty: 'medium',
    cuisine: 'French',
    dietary_tags: [],
    nutrition: { calories: 385, protein: 18, carbs: 38, fat: 18, fiber: 4 },
    image_url: 'https://images.pexels.com/photos/539451/pexels-photo-539451.jpeg'
  },
  {
    name: 'BBQ Pulled Pork',
    description: 'Slow-cooked tender pork shoulder with tangy BBQ sauce',
    ingredients: [
      { name: 'pork shoulder', amount: '4', unit: 'lbs' },
      { name: 'bbq sauce', amount: '2', unit: 'cups' },
      { name: 'brown sugar', amount: '0.25', unit: 'cup' },
      { name: 'paprika', amount: '2', unit: 'tbsp' },
      { name: 'onion powder', amount: '1', unit: 'tbsp' },
      { name: 'garlic powder', amount: '1', unit: 'tbsp' },
      { name: 'hamburger buns', amount: '12', unit: 'pieces' },
      { name: 'coleslaw', amount: '2', unit: 'cups' }
    ],
    instructions: [
      'Mix brown sugar, paprika, onion powder, and garlic powder for rub',
      'Rub spice mixture all over pork shoulder',
      'Place pork in slow cooker',
      'Cook on low for 8-10 hours until tender',
      'Shred pork with two forks',
      'Mix shredded pork with BBQ sauce',
      'Toast hamburger buns if desired',
      'Serve pulled pork on buns topped with coleslaw'
    ],
    prep_time: 15,
    cook_time: 480,
    servings: 12,
    difficulty: 'easy',
    cuisine: 'American',
    dietary_tags: [],
    nutrition: { calories: 445, protein: 32, carbs: 38, fat: 18, fiber: 2 },
    image_url: 'https://images.pexels.com/photos/8697355/pexels-photo-8697355.jpeg'
  },
  {
    name: 'Falafel Bowl',
    description: 'Middle Eastern bowl with crispy falafel, hummus, and fresh vegetables',
    ingredients: [
      { name: 'chickpeas', amount: '2', unit: 'cans' },
      { name: 'onion', amount: '1', unit: 'piece' },
      { name: 'garlic', amount: '4', unit: 'cloves' },
      { name: 'parsley', amount: '1', unit: 'cup' },
      { name: 'cumin', amount: '2', unit: 'tsp' },
      { name: 'hummus', amount: '1', unit: 'cup' },
      { name: 'cucumbers', amount: '2', unit: 'cups' },
      { name: 'tomatoes', amount: '2', unit: 'cups' }
    ],
    instructions: [
      'Drain and dry chickpeas thoroughly',
      'Pulse chickpeas, onion, garlic, parsley, and cumin in food processor',
      'Form mixture into small balls',
      'Bake at 375°F for 25 minutes, flipping halfway',
      'Dice cucumbers and tomatoes',
      'Prepare bowls with falafel and vegetables',
      'Add a generous scoop of hummus',
      'Drizzle with tahini sauce if desired'
    ],
    prep_time: 20,
    cook_time: 25,
    servings: 4,
    difficulty: 'medium',
    cuisine: 'Middle Eastern',
    dietary_tags: ['vegetarian', 'vegan'],
    nutrition: { calories: 380, protein: 16, carbs: 52, fat: 12, fiber: 14 },
    image_url: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'
  },
  {
    name: 'Teriyaki Chicken',
    description: 'Sweet and savory Japanese-style glazed chicken',
    ingredients: [
      { name: 'chicken thighs', amount: '2', unit: 'lbs' },
      { name: 'soy sauce', amount: '0.5', unit: 'cup' },
      { name: 'mirin', amount: '0.25', unit: 'cup' },
      { name: 'brown sugar', amount: '0.25', unit: 'cup' },
      { name: 'ginger', amount: '2', unit: 'tbsp' },
      { name: 'garlic', amount: '4', unit: 'cloves' },
      { name: 'sesame seeds', amount: '2', unit: 'tbsp' },
      { name: 'green onions', amount: '4', unit: 'pieces' }
    ],
    instructions: [
      'Mix soy sauce, mirin, brown sugar, ginger, and garlic for sauce',
      'Cut chicken into bite-sized pieces',
      'Marinate chicken in half the sauce for 30 minutes',
      'Heat a large skillet over medium-high heat',
      'Cook chicken until browned and cooked through',
      'Pour remaining sauce over chicken',
      'Simmer until sauce thickens and glazes chicken',
      'Garnish with sesame seeds and sliced green onions'
    ],
    prep_time: 35,
    cook_time: 15,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'Japanese',
    dietary_tags: [],
    nutrition: { calories: 365, protein: 32, carbs: 24, fat: 16, fiber: 1 },
    image_url: 'https://images.pexels.com/photos/2347311/pexels-photo-2347311.jpeg'
  },
  {
    name: 'Lentil Soup',
    description: 'Hearty and nutritious vegetarian soup packed with protein',
    ingredients: [
      { name: 'lentils', amount: '2', unit: 'cups' },
      { name: 'vegetable broth', amount: '6', unit: 'cups' },
      { name: 'carrots', amount: '2', unit: 'cups' },
      { name: 'celery', amount: '1', unit: 'cup' },
      { name: 'onion', amount: '1', unit: 'piece' },
      { name: 'garlic', amount: '4', unit: 'cloves' },
      { name: 'cumin', amount: '2', unit: 'tsp' },
      { name: 'spinach', amount: '2', unit: 'cups' }
    ],
    instructions: [
      'Rinse lentils and pick out any debris',
      'Dice carrots, celery, and onion',
      'Sauté vegetables in olive oil until softened',
      'Add minced garlic and cumin, cook 1 minute',
      'Add lentils and vegetable broth',
      'Bring to a boil, then reduce heat and simmer 30 minutes',
      'Stir in fresh spinach until wilted',
      'Season with salt and pepper to taste'
    ],
    prep_time: 15,
    cook_time: 40,
    servings: 6,
    difficulty: 'easy',
    cuisine: 'Mediterranean',
    dietary_tags: ['vegetarian', 'vegan', 'gluten-free'],
    nutrition: { calories: 245, protein: 16, carbs: 42, fat: 2, fiber: 16 },
    image_url: 'https://images.pexels.com/photos/539451/pexels-photo-539451.jpeg'
  },
  {
    name: 'Beef Stroganoff',
    description: 'Classic Russian dish with tender beef in creamy mushroom sauce',
    ingredients: [
      { name: 'beef sirloin', amount: '1.5', unit: 'lbs' },
      { name: 'mushrooms', amount: '1', unit: 'lb' },
      { name: 'sour cream', amount: '1', unit: 'cup' },
      { name: 'beef broth', amount: '2', unit: 'cups' },
      { name: 'onion', amount: '1', unit: 'piece' },
      { name: 'garlic', amount: '3', unit: 'cloves' },
      { name: 'egg noodles', amount: '12', unit: 'oz' },
      { name: 'flour', amount: '2', unit: 'tbsp' }
    ],
    instructions: [
      'Slice beef into thin strips',
      'Brown beef in batches, set aside',
      'Sauté sliced mushrooms and onions until golden',
      'Add garlic and flour, cook 1 minute',
      'Pour in beef broth and bring to a simmer',
      'Return beef to pan and cook until tender',
      'Cook egg noodles according to package directions',
      'Stir in sour cream and serve over noodles'
    ],
    prep_time: 15,
    cook_time: 30,
    servings: 6,
    difficulty: 'medium',
    cuisine: 'Russian',
    dietary_tags: [],
    nutrition: { calories: 485, protein: 34, carbs: 42, fat: 18, fiber: 3 },
    image_url: 'https://images.pexels.com/photos/8697355/pexels-photo-8697355.jpeg'
  },
  {
    name: 'Poke Bowl',
    description: 'Hawaiian-style bowl with fresh raw tuna and vegetables',
    ingredients: [
      { name: 'sushi-grade tuna', amount: '1', unit: 'lb' },
      { name: 'sushi rice', amount: '2', unit: 'cups' },
      { name: 'soy sauce', amount: '0.25', unit: 'cup' },
      { name: 'sesame oil', amount: '1', unit: 'tbsp' },
      { name: 'avocado', amount: '2', unit: 'pieces' },
      { name: 'edamame', amount: '1', unit: 'cup' },
      { name: 'seaweed salad', amount: '1', unit: 'cup' },
      { name: 'sesame seeds', amount: '2', unit: 'tbsp' }
    ],
    instructions: [
      'Cook sushi rice according to package directions',
      'Cube fresh tuna into bite-sized pieces',
      'Mix soy sauce and sesame oil for marinade',
      'Marinate tuna for 10 minutes',
      'Slice avocado',
      'Cook edamame if using frozen',
      'Arrange rice in bowls',
      'Top with tuna, avocado, edamame, seaweed salad, and sesame seeds'
    ],
    prep_time: 20,
    cook_time: 20,
    servings: 4,
    difficulty: 'easy',
    cuisine: 'Hawaiian',
    dietary_tags: ['gluten-free'],
    nutrition: { calories: 520, protein: 32, carbs: 58, fat: 16, fiber: 6 },
    image_url: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'
  }
];

const substitutions = [
  { ingredient: 'butter', substitutes: ['olive oil', 'coconut oil', 'margarine'] },
  { ingredient: 'milk', substitutes: ['almond milk', 'oat milk', 'soy milk', 'coconut milk'] },
  { ingredient: 'eggs', substitutes: ['flax eggs', 'chia eggs', 'applesauce'] },
  { ingredient: 'chicken breast', substitutes: ['chicken thighs', 'turkey', 'tofu'] },
  { ingredient: 'ground beef', substitutes: ['ground turkey', 'ground chicken', 'plant-based meat'] },
  { ingredient: 'sour cream', substitutes: ['greek yogurt', 'coconut cream'] },
  { ingredient: 'heavy cream', substitutes: ['coconut cream', 'cashew cream'] },
  { ingredient: 'parmesan cheese', substitutes: ['pecorino romano', 'nutritional yeast'] },
  { ingredient: 'soy sauce', substitutes: ['tamari', 'coconut aminos'] },
  { ingredient: 'white wine', substitutes: ['chicken broth', 'vegetable broth', 'apple cider vinegar'] },
  { ingredient: 'bread crumbs', substitutes: ['panko', 'crushed crackers', 'almond meal'] },
  { ingredient: 'all-purpose flour', substitutes: ['whole wheat flour', 'almond flour', 'gluten-free flour'] },
  { ingredient: 'white sugar', substitutes: ['brown sugar', 'honey', 'maple syrup', 'coconut sugar'] },
  { ingredient: 'tomato sauce', substitutes: ['crushed tomatoes', 'tomato paste with water'] },
  { ingredient: 'lemon juice', substitutes: ['lime juice', 'white wine vinegar'] },
  { ingredient: 'garlic', substitutes: ['garlic powder', 'shallots'] },
  { ingredient: 'onion', substitutes: ['shallots', 'leeks', 'onion powder'] },
  { ingredient: 'fresh herbs', substitutes: ['dried herbs'] },
  { ingredient: 'greek yogurt', substitutes: ['sour cream', 'plain yogurt'] },
  { ingredient: 'mayonnaise', substitutes: ['greek yogurt', 'avocado'] }
];

export async function seedDatabase() {
  try {
    console.log('Seeding recipes...');
    const { error: recipesError } = await supabase
      .from('recipes')
      .upsert(recipes, { onConflict: 'name' });

    if (recipesError) {
      console.error('Error seeding recipes:', recipesError);
      throw recipesError;
    }

    console.log('Seeding substitutions...');
    const { error: substitutionsError } = await supabase
      .from('ingredient_substitutions')
      .upsert(substitutions, { onConflict: 'ingredient' });

    if (substitutionsError) {
      console.error('Error seeding substitutions:', substitutionsError);
      throw substitutionsError;
    }

    console.log('Database seeded successfully!');
    return { success: true };
  } catch (error) {
    console.error('Seeding failed:', error);
    return { success: false, error };
  }
}

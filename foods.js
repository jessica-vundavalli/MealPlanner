/* =========================================================
   Food list
   Each food: [name, calories, protein g, carbs g, fat g]
   All numbers are per 100 grams.

   Values are rounded averages based on USDA FoodData Central
   reference foods. Real food varies by brand and recipe, so
   treat totals as close estimates, not exact numbers.

   "cooked" and "raw" matter a lot: rice and pasta roughly
   triple in weight when cooked, and meat loses about a quarter.
   Weigh food in the same state as the name says.

   To add a food, copy a line and change the numbers.
   ========================================================= */
const FOODS = [
  // ----- Meat, fish and eggs -----
  ["Chicken breast, cooked",            165, 31,   0,    3.6],
  ["Chicken breast, raw",               120, 22.5, 0,    2.6],
  ["Chicken thigh, cooked, no skin",    209, 26,   0,    10.9],
  ["Ground beef 85% lean, cooked",      250, 26,   0,    15],
  ["Ground beef 85% lean, raw",         215, 18.6, 0,    15],
  ["Ground turkey, cooked",             203, 27,   0,    10],
  ["Steak (sirloin), cooked",           206, 29,   0,    9],
  ["Pork chop, cooked",                 231, 26,   0,    13.5],
  ["Bacon, cooked",                     541, 37,   1.4,  42],
  ["Ham, sliced",                       145, 21,   1.5,  6],
  ["Turkey breast, deli sliced",        104, 17,   4,    2],
  ["Sausage (pork), cooked",            301, 17,   2,    25],
  ["Salmon, cooked",                    206, 22,   0,    12.4],
  ["Salmon, raw",                       208, 20,   0,    13.4],
  ["Tuna, canned in water",             116, 26,   0,    0.8],
  ["Shrimp, cooked",                     99, 24,   0.2,  0.3],
  ["Cod / white fish, cooked",          105, 23,   0,    0.9],
  ["Tilapia, cooked",                   128, 26,   0,    2.7],
  ["Egg, whole (large egg is 50 g)",    143, 12.6, 0.7,  9.5],
  ["Egg white",                          52, 10.9, 0.7,  0.2],
  ["Tofu, firm",                        144, 17.3, 2.8,  8.7],
  ["Tempeh",                            192, 20.3, 7.6,  10.8],

  // ----- Dairy -----
  ["Milk, whole",                        61, 3.2,  4.8,  3.3],
  ["Milk, 2%",                           50, 3.3,  4.8,  2],
  ["Milk, skim",                         34, 3.4,  5,    0.1],
  ["Almond milk, unsweetened",           15, 0.6,  0.3,  1.2],
  ["Oat milk",                           48, 1,    6.7,  2.2],
  ["Greek yogurt, plain nonfat",         59, 10.3, 3.6,  0.4],
  ["Greek yogurt, plain whole",          97, 9,    3.9,  5],
  ["Yogurt, plain",                      61, 3.5,  4.7,  3.3],
  ["Cheddar cheese",                    403, 23,   3.1,  33],
  ["Mozzarella cheese",                 280, 28,   3.1,  17],
  ["Parmesan cheese",                   420, 29,   14,   28],
  ["Feta cheese",                       264, 14,   4.1,  21],
  ["Cottage cheese, low fat",            72, 12.4, 2.7,  1],
  ["Cream cheese",                      342, 6,    4.1,  34],
  ["Butter",                            717, 0.9,  0.1,  81],
  ["Heavy cream",                       340, 2.8,  2.7,  36],

  // ----- Grains, bread and pasta -----
  ["White rice, cooked",                130, 2.7,  28.2, 0.3],
  ["White rice, dry",                   360, 6.6,  79,   0.6],
  ["Brown rice, cooked",                123, 2.7,  25.6, 1],
  ["Pasta, cooked",                     158, 5.8,  30.9, 0.9],
  ["Pasta, dry",                        371, 13,   75,   1.5],
  ["Quinoa, cooked",                    120, 4.4,  21.3, 1.9],
  ["Oats, dry (rolled)",                379, 13.2, 67.7, 6.5],
  ["Oatmeal, cooked with water",         71, 2.5,  12,   1.5],
  ["Bread, white",                      266, 7.6,  49,   3.3],
  ["Bread, whole wheat",                252, 12.4, 42.7, 3.5],
  ["Bagel, plain",                      257, 10,   50,   1.6],
  ["Tortilla, flour",                   306, 8,    50,   8],
  ["Tortilla, corn",                    218, 5.7,  44.6, 2.9],
  ["Pita bread",                        275, 9.1,  55.7, 1.2],
  ["Couscous, cooked",                  112, 3.8,  23.2, 0.2],
  ["Egg noodles, cooked",               138, 4.5,  25,   2.1],
  ["Rice noodles, cooked",              108, 1.8,  24,   0.2],
  ["Granola",                           471, 10,   64,   20],
  ["Cereal, corn flakes",               357, 7.5,  84,   0.4],
  ["Pancake, plain",                    227, 6.4,  28,   9.7],
  ["Crackers, saltine",                 421, 9.5,  74,   8.6],

  // ----- Beans and legumes -----
  ["Black beans, cooked/canned",        132, 8.9,  23.7, 0.5],
  ["Chickpeas, cooked/canned",          164, 8.9,  27.4, 2.6],
  ["Kidney beans, cooked",              127, 8.7,  22.8, 0.5],
  ["Lentils, cooked",                   116, 9,    20.1, 0.4],
  ["Edamame",                           121, 11.9, 8.9,  5.2],
  ["Hummus",                            166, 7.9,  14.3, 9.6],
  ["Refried beans",                      91, 5.4,  15,   1.2],

  // ----- Vegetables -----
  ["Broccoli",                           34, 2.8,  6.6,  0.4],
  ["Spinach",                            23, 2.9,  3.6,  0.4],
  ["Kale",                               35, 2.9,  4.4,  1.5],
  ["Lettuce, romaine",                   17, 1.2,  3.3,  0.3],
  ["Mixed salad greens",                 20, 1.5,  3.5,  0.2],
  ["Carrot",                             41, 0.9,  9.6,  0.2],
  ["Bell pepper",                        26, 1,    6,    0.3],
  ["Tomato",                             18, 0.9,  3.9,  0.2],
  ["Cucumber",                           15, 0.7,  3.6,  0.1],
  ["Onion",                              40, 1.1,  9.3,  0.1],
  ["Garlic",                            149, 6.4,  33,   0.5],
  ["Mushrooms",                          22, 3.1,  3.3,  0.3],
  ["Zucchini",                           17, 1.2,  3.1,  0.3],
  ["Green beans",                        31, 1.8,  7,    0.2],
  ["Cauliflower",                        25, 1.9,  5,    0.3],
  ["Asparagus",                          20, 2.2,  3.9,  0.1],
  ["Brussels sprouts",                   43, 3.4,  9,    0.3],
  ["Cabbage",                            25, 1.3,  5.8,  0.1],
  ["Celery",                             16, 0.7,  3,    0.2],
  ["Corn, sweet",                        86, 3.3,  19,   1.4],
  ["Peas, green",                        81, 5.4,  14.5, 0.4],
  ["Potato, baked with skin",            93, 2.5,  21.2, 0.1],
  ["Potato, boiled",                     87, 1.9,  20,   0.1],
  ["Sweet potato, baked",                90, 2,    20.7, 0.2],
  ["French fries",                      312, 3.4,  41,   15],
  ["Avocado",                           160, 2,    8.5,  14.7],

  // ----- Fruit -----
  ["Apple",                              52, 0.3,  13.8, 0.2],
  ["Banana",                             89, 1.1,  22.8, 0.3],
  ["Orange",                             47, 0.9,  11.8, 0.1],
  ["Strawberries",                       32, 0.7,  7.7,  0.3],
  ["Blueberries",                        57, 0.7,  14.5, 0.3],
  ["Raspberries",                        52, 1.2,  11.9, 0.7],
  ["Grapes",                             69, 0.7,  18.1, 0.2],
  ["Pineapple",                          50, 0.5,  13.1, 0.1],
  ["Mango",                              60, 0.8,  15,   0.4],
  ["Watermelon",                         30, 0.6,  7.6,  0.2],
  ["Peach",                              39, 0.9,  9.5,  0.3],
  ["Pear",                               57, 0.4,  15.2, 0.1],
  ["Lemon / lime juice",                 22, 0.4,  6.9,  0.2],
  ["Raisins",                           299, 3.1,  79,   0.5],
  ["Dates",                             282, 2.5,  75,   0.4],

  // ----- Nuts, seeds and spreads -----
  ["Peanut butter",                     588, 25,   20,   50],
  ["Almond butter",                     614, 21,   19,   56],
  ["Almonds",                           579, 21,   21.6, 49.9],
  ["Peanuts",                           567, 25.8, 16.1, 49.2],
  ["Walnuts",                           654, 15.2, 13.7, 65.2],
  ["Cashews",                           553, 18.2, 30.2, 43.9],
  ["Chia seeds",                        486, 16.5, 42.1, 30.7],
  ["Sunflower seeds",                   584, 20.8, 20,   51.5],
  ["Flax seeds, ground",                534, 18.3, 28.9, 42.2],

  // ----- Oils, sauces and extras -----
  ["Olive oil",                         884, 0,    0,    100],
  ["Vegetable oil",                     884, 0,    0,    100],
  ["Mayonnaise",                        680, 1,    0.6,  75],
  ["Ranch dressing",                    430, 1.3,  6,    45],
  ["Vinaigrette dressing",              290, 0.2,  10,   28],
  ["Ketchup",                           101, 1,    27,   0.1],
  ["Mustard",                            60, 3.7,  5.8,  3.3],
  ["Soy sauce",                          53, 8.1,  4.9,  0.6],
  ["Salsa",                              36, 1.5,  7,    0.2],
  ["Pasta sauce, tomato",                50, 1.4,  8,    1.5],
  ["Pesto",                             418, 5,    6,    42],
  ["BBQ sauce",                         172, 0.8,  41,   0.6],
  ["Hot sauce",                          12, 0.5,  1.8,  0.4],
  ["Honey",                             304, 0.3,  82.4, 0],
  ["Maple syrup",                       260, 0,    67,   0.1],
  ["Sugar",                             387, 0,    100,  0],
  ["Jam / jelly",                       250, 0.4,  65,   0.1],

  // ----- Snacks and sweets -----
  ["Dark chocolate (70%)",              598, 7.8,  45.9, 42.6],
  ["Milk chocolate",                    535, 7.7,  59.4, 29.7],
  ["Potato chips",                      536, 7,    53,   34.6],
  ["Tortilla chips",                    489, 7,    63,   23],
  ["Popcorn, air-popped",               387, 13,   78,   4.5],
  ["Pretzels",                          380, 10,   80,   3],
  ["Protein powder (whey)",             400, 80,   8,    6],
  ["Protein bar (average)",             380, 30,   40,   12],
  ["Ice cream, vanilla",                207, 3.5,  23.6, 11],
  ["Cookie, chocolate chip",            488, 5.4,  64,   24],

  // ----- Drinks -----
  ["Orange juice",                       45, 0.7,  10.4, 0.2],
  ["Apple juice",                        46, 0.1,  11.3, 0.1],
  ["Soda (cola)",                        42, 0,    10.6, 0],
  ["Coffee, black",                       1, 0.1,  0,    0],
  ["Beer",                               43, 0.5,  3.6,  0],
  ["Wine, red",                          85, 0.1,  2.6,  0]
];

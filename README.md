# Meal Planner

A weekly meal planner that works like a game. You log meals, earn points, level up and unlock new themes.

## How to open it

Double-click `index.html` and it opens in your browser. You don't need to install anything.

## What it does

- **Week view** shows Monday to Sunday with real dates. Use the arrows to move between weeks.
- **Meals** lists every meal for the week. You can filter by day or type, search, edit and delete.
- **Summary tiles** show averages *per day*. Days with no data and blank fields are skipped, so they don't drag the numbers down.
- **Progress** shows your level, points, logging streak, themes and badges.
- **Activity** is a log of everything you've done.
- **Settings** (the gear icon) has dark mode, larger text, high contrast and reduced motion. These are always free. It also lets you download or restore a backup.

## Working out nutrition from ingredients

In the meal form, search a food, type the grams and click **Add**. The calories, protein, carbs and fat fill in by themselves, and you can still change them.

- About 170 common foods are built in (`foods.js`), with numbers per 100 g based on USDA reference values.
- **Search online** looks up the free USDA FoodData Central database. It works without sign-up a few dozen times an hour. For more, get a free key at fdc.nal.usda.gov/api-key-signup and paste it in Settings.
- **Add as my own food** lets you type the numbers from a package label. Foods you add or pick online are remembered.
- Weigh food in the state the name says, like "cooked" or "raw". Rice roughly triples in weight when cooked, so this matters a lot.

## Points

| Action | Points |
|---|---|
| Fill a meal slot (one breakfast, lunch, dinner, snack per day) | +10 |
| That meal has calories, protein, carbs and fat | +5 |
| Full day (breakfast, lunch and dinner) | +15 |
| Each real day you log something | +10 |

Deleting a meal takes its points back. Levels, unlocked themes and badges stay once you earn them.

## Files

- `index.html` is the page structure
- `style.css` is the look. Colors are variables at the top, and themes are right below them.
- `foods.js` is the built-in food list. Copy a line to add a food.
- `script.js` is the behavior. Points, levels, themes and badges are listed at the top so they're easy to change.

Your data is saved only in your browser (localStorage). If you used the old version in the same browser, your meals are moved over automatically.

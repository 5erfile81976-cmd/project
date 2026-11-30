import type { FoodCategory, FoodItem } from './types';

// Значения примерные, на 100 г продукта (готового/сырого, как принято в справочниках).

export const CATEGORIES: {
  value: FoodCategory | 'all';
  label: string;
  emoji: string;
}[] = [
  { value: 'all', label: 'Все', emoji: '🍽️' },
  { value: 'protein', label: 'Белки', emoji: '🥩' },
  { value: 'carbs', label: 'Гарниры', emoji: '🍚' },
  { value: 'vegetables', label: 'Овощи', emoji: '🥦' },
  { value: 'fruits', label: 'Фрукты', emoji: '🍎' },
  { value: 'dairy', label: 'Молочное', emoji: '🥛' },
  { value: 'snacks', label: 'Перекусы', emoji: '🥜' },
  { value: 'dishes', label: 'Готовые блюда', emoji: '🍲' },
];

export const FOODS: FoodItem[] = [
  // Белковые продукты
  { id: 'chicken-breast', name: 'Куриная грудка (варёная)', emoji: '🍗', category: 'protein', kcal: 165, protein: 31, fat: 3.6, carbs: 0 },
  { id: 'chicken-thigh', name: 'Куриное бедро', emoji: '🍗', category: 'protein', kcal: 209, protein: 26, fat: 11, carbs: 0 },
  { id: 'turkey', name: 'Индейка филе', emoji: '🦃', category: 'protein', kcal: 135, protein: 30, fat: 1, carbs: 0 },
  { id: 'beef', name: 'Говядина постная', emoji: '🥩', category: 'protein', kcal: 187, protein: 26, fat: 9, carbs: 0 },
  { id: 'pork', name: 'Свинина нежирная', emoji: '🥓', category: 'protein', kcal: 242, protein: 27, fat: 14, carbs: 0 },
  { id: 'salmon', name: 'Лосось запечённый', emoji: '🐟', category: 'protein', kcal: 208, protein: 20, fat: 13, carbs: 0 },
  { id: 'cod', name: 'Треска / минтай', emoji: '🐠', category: 'protein', kcal: 82, protein: 18, fat: 0.7, carbs: 0 },
  { id: 'tuna', name: 'Тунец консервированный', emoji: '🐟', category: 'protein', kcal: 116, protein: 26, fat: 1, carbs: 0 },
  { id: 'shrimp', name: 'Креветки отварные', emoji: '🦐', category: 'protein', kcal: 99, protein: 24, fat: 0.3, carbs: 0.2 },
  { id: 'egg', name: 'Яйцо куриное', emoji: '🥚', category: 'protein', kcal: 155, protein: 13, fat: 11, carbs: 1.1 },
  { id: 'cottage-5', name: 'Творог 5%', emoji: '🥛', category: 'protein', kcal: 121, protein: 17, fat: 5, carbs: 3 },
  { id: 'tofu', name: 'Тофу соевый', emoji: '🧊', category: 'protein', kcal: 76, protein: 8, fat: 4.8, carbs: 1.9 },
  { id: 'cheese', name: 'Сыр твёрдый', emoji: '🧀', category: 'protein', kcal: 380, protein: 25, fat: 30, carbs: 1 },

  // Гарниры / углеводы
  { id: 'rice', name: 'Рис варёный', emoji: '🍚', category: 'carbs', kcal: 130, protein: 2.7, fat: 0.3, carbs: 28 },
  { id: 'buckwheat', name: 'Гречка варёная', emoji: '🌾', category: 'carbs', kcal: 110, protein: 4.2, fat: 1.1, carbs: 21 },
  { id: 'oatmeal', name: 'Овсянка на воде', emoji: '🥣', category: 'carbs', kcal: 68, protein: 2.5, fat: 1.4, carbs: 12 },
  { id: 'pasta', name: 'Макароны из тв. сортов', emoji: '🍝', category: 'carbs', kcal: 131, protein: 5, fat: 1.1, carbs: 25 },
  { id: 'potato', name: 'Картофель отварной', emoji: '🥔', category: 'carbs', kcal: 87, protein: 2, fat: 0.1, carbs: 20 },
  { id: 'sweet-potato', name: 'Батат запечённый', emoji: '🍠', category: 'carbs', kcal: 86, protein: 1.6, fat: 0.1, carbs: 20 },
  { id: 'quinoa', name: 'Киноа варёная', emoji: '🌾', category: 'carbs', kcal: 120, protein: 4.4, fat: 1.9, carbs: 21 },
  { id: 'bulgur', name: 'Булгур варёный', emoji: '🌾', category: 'carbs', kcal: 83, protein: 3, fat: 0.2, carbs: 18 },
  { id: 'lentils', name: 'Чечевица варёная', emoji: '🫘', category: 'carbs', kcal: 116, protein: 9, fat: 0.4, carbs: 20 },
  { id: 'bread-white', name: 'Хлеб белый', emoji: '🍞', category: 'carbs', kcal: 265, protein: 9, fat: 3, carbs: 49 },
  { id: 'bread-whole', name: 'Хлеб цельнозерновой', emoji: '🍞', category: 'carbs', kcal: 247, protein: 13, fat: 3.4, carbs: 41 },

  // Овощи
  { id: 'cucumber', name: 'Огурец свежий', emoji: '🥒', category: 'vegetables', kcal: 15, protein: 0.7, fat: 0.1, carbs: 3.6 },
  { id: 'tomato', name: 'Помидор', emoji: '🍅', category: 'vegetables', kcal: 18, protein: 0.9, fat: 0.2, carbs: 3.9 },
  { id: 'broccoli', name: 'Брокколи', emoji: '🥦', category: 'vegetables', kcal: 34, protein: 2.8, fat: 0.4, carbs: 6.6 },
  { id: 'spinach', name: 'Шпинат свежий', emoji: '🥬', category: 'vegetables', kcal: 23, protein: 2.9, fat: 0.4, carbs: 3.6 },
  { id: 'cabbage', name: 'Капуста белокочанная', emoji: '🥬', category: 'vegetables', kcal: 25, protein: 1.3, fat: 0.1, carbs: 5.8 },
  { id: 'carrot', name: 'Морковь', emoji: '🥕', category: 'vegetables', kcal: 41, protein: 0.9, fat: 0.2, carbs: 9.6 },
  { id: 'pepper', name: 'Перец болгарский', emoji: '🫑', category: 'vegetables', kcal: 31, protein: 1, fat: 0.3, carbs: 6 },
  { id: 'zucchini', name: 'Кабачок', emoji: '🥒', category: 'vegetables', kcal: 17, protein: 1.2, fat: 0.3, carbs: 3.1 },
  { id: 'beet', name: 'Свёкла варёная', emoji: '🥕', category: 'vegetables', kcal: 43, protein: 1.6, fat: 0.2, carbs: 9.6 },

  // Фрукты и ягоды
  { id: 'apple', name: 'Яблоко', emoji: '🍎', category: 'fruits', kcal: 52, protein: 0.3, fat: 0.2, carbs: 14 },
  { id: 'banana', name: 'Банан', emoji: '🍌', category: 'fruits', kcal: 89, protein: 1.1, fat: 0.3, carbs: 23 },
  { id: 'orange', name: 'Апельсин', emoji: '🍊', category: 'fruits', kcal: 47, protein: 0.9, fat: 0.1, carbs: 12 },
  { id: 'pear', name: 'Груша', emoji: '🍐', category: 'fruits', kcal: 57, protein: 0.4, fat: 0.1, carbs: 15 },
  { id: 'strawberry', name: 'Клубника', emoji: '🍓', category: 'fruits', kcal: 32, protein: 0.7, fat: 0.3, carbs: 7.7 },
  { id: 'blueberry', name: 'Черника / голубика', emoji: '🫐', category: 'fruits', kcal: 57, protein: 0.7, fat: 0.3, carbs: 14 },
  { id: 'grape', name: 'Виноград', emoji: '🍇', category: 'fruits', kcal: 69, protein: 0.7, fat: 0.2, carbs: 18 },
  { id: 'avocado', name: 'Авокадо', emoji: '🥑', category: 'fruits', kcal: 160, protein: 2, fat: 15, carbs: 9 },

  // Молочное
  { id: 'milk', name: 'Молоко 2.5%', emoji: '🥛', category: 'dairy', kcal: 52, protein: 2.8, fat: 2.5, carbs: 4.7 },
  { id: 'kefir', name: 'Кефир 2.5%', emoji: '🥛', category: 'dairy', kcal: 50, protein: 2.9, fat: 2.5, carbs: 4 },
  { id: 'greek-yogurt', name: 'Йогурт греческий', emoji: '🥛', category: 'dairy', kcal: 59, protein: 10, fat: 0.4, carbs: 3.6 },
  { id: 'ryazhenka', name: 'Ряженка 2.5%', emoji: '🥛', category: 'dairy', kcal: 54, protein: 2.9, fat: 2.5, carbs: 4.2 },
  { id: 'butter', name: 'Масло сливочное', emoji: '🧈', category: 'dairy', kcal: 717, protein: 0.9, fat: 81, carbs: 0.9 },

  // Перекусы
  { id: 'almond', name: 'Миндаль', emoji: '🥜', category: 'snacks', kcal: 579, protein: 21, fat: 50, carbs: 22 },
  { id: 'walnut', name: 'Грецкий орех', emoji: '🥜', category: 'snacks', kcal: 654, protein: 15, fat: 65, carbs: 14 },
  { id: 'peanut', name: 'Арахис', emoji: '🥜', category: 'snacks', kcal: 567, protein: 26, fat: 49, carbs: 16 },
  { id: 'dark-chocolate', name: 'Шоколад тёмный 70%', emoji: '🍫', category: 'snacks', kcal: 546, protein: 4.9, fat: 31, carbs: 61 },
  { id: 'honey', name: 'Мёд натуральный', emoji: '🍯', category: 'snacks', kcal: 304, protein: 0.3, fat: 0, carbs: 82 },
  { id: 'protein-bar', name: 'Протеиновый батончик', emoji: '🍫', category: 'snacks', kcal: 340, protein: 30, fat: 11, carbs: 28 },

  // Готовые блюда
  { id: 'borscht', name: 'Борщ домашний', emoji: '🍲', category: 'dishes', kcal: 57, protein: 3, fat: 2, carbs: 6 },
  { id: 'chicken-soup', name: 'Суп куриный с лапшой', emoji: '🍜', category: 'dishes', kcal: 40, protein: 2, fat: 1, carbs: 5 },
  { id: 'omelette', name: 'Омлет из 2 яиц с молоком', emoji: '🍳', category: 'dishes', kcal: 154, protein: 10.6, fat: 11.5, carbs: 1.9 },
  { id: 'syrniki', name: 'Сырники творожные', emoji: '🥞', category: 'dishes', kcal: 185, protein: 14, fat: 6, carbs: 18 },
  { id: 'pilaf', name: 'Плов с курицей', emoji: '🍛', category: 'dishes', kcal: 200, protein: 6, fat: 9, carbs: 26 },
  { id: 'pizza', name: 'Пицца Маргарита', emoji: '🍕', category: 'dishes', kcal: 266, protein: 11, fat: 10, carbs: 33 },
  { id: 'pancakes', name: 'Блины домашние', emoji: '🥞', category: 'dishes', kcal: 233, protein: 6, fat: 10, carbs: 28 },
  { id: 'veg-salad', name: 'Овощной салат с маслом', emoji: '🥗', category: 'dishes', kcal: 80, protein: 1, fat: 7, carbs: 4 },
  { id: 'greek-salad', name: 'Греческий салат', emoji: '🥗', category: 'dishes', kcal: 90, protein: 3, fat: 7, carbs: 5 },
];

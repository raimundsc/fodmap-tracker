// Curated FODMAP food database focused on common everyday foods
// Levels: 'high' | 'moderate' | 'low'
// Groups: Fructans, GOS, Lactose, Fructose, Polyols, Low
// Each food has an emoji fallback and optional ./icons/<name>.png matching Apple emoji style

window.FODMAP_GROUPS = [
  { id: 'Fructans', label: 'Fructans', desc: 'Wheat, garlic, onion, rye' },
  { id: 'Lactose', label: 'Lactose', desc: 'Milk, yogurt, soft cheese' },
  { id: 'Fructose', label: 'Fructose', desc: 'Apples, honey, mango, HFCS' },
  { id: 'GOS', label: 'GOS', desc: 'Beans, lentils, chickpeas, cashews' },
  { id: 'Polyols', label: 'Polyols', desc: 'Stone fruit, mushrooms, sweeteners' }
];

window.SYMPTOMS = [
  { id: 'bloating', label: 'Bloating' },
  { id: 'cramping', label: 'Cramping' },
  { id: 'gas', label: 'Gas' },
  { id: 'urgency', label: 'Urgency' },
  { id: 'reflux', label: 'Reflux' },
  { id: 'nausea', label: 'Nausea' },
  { id: 'fatigue', label: 'Fatigue' },
  { id: 'brainfog', label: 'Brain Fog' }
];

window.FEELING_LEVELS = [
  { value: 1, label: 'Rough', emoji: '😣', color: '#D64545', bg: '#FCECEC' },
  { value: 2, label: 'Uncomfortable', emoji: '😕', color: '#E07A38', bg: '#FDF1E8' },
  { value: 3, label: 'Okay', emoji: '😐', color: '#C9971A', bg: '#FCF6E3' },
  { value: 4, label: 'Good', emoji: '🙂', color: '#4B8F5E', bg: '#EAF4ED' },
  { value: 5, label: 'Great', emoji: '😌', color: '#247A4D', bg: '#E3F5EC' }
];

window.DEFAULT_FOODS = [
  // HIGH FODMAP — Common triggers
  { id: 'garlic', name: 'Garlic', level: 'high', group: 'Fructans', category: 'Aromatics', emoji: '🧄' },
  { id: 'onion', name: 'Onion', level: 'high', group: 'Fructans', category: 'Aromatics', emoji: '🧅' },
  { id: 'shallot', name: 'Shallot', level: 'high', group: 'Fructans', category: 'Aromatics', emoji: '🧅', icon: './icons/shallot.png' },
  { id: 'leek', name: 'Leek (bulb)', level: 'high', group: 'Fructans', category: 'Aromatics', emoji: '🥬', icon: './icons/leek.png' },
  { id: 'spring-onion', name: 'Spring Onion (white)', level: 'high', group: 'Fructans', category: 'Aromatics', emoji: '🧅', icon: './icons/spring-onion.png' },
  { id: 'wheat-bread', name: 'Wheat Bread / Pasta', level: 'high', group: 'Fructans', category: 'Grains', emoji: '🍞' },
  { id: 'rye', name: 'Rye Bread', level: 'high', group: 'Fructans', category: 'Grains', emoji: '🍞', icon: './icons/rye-bread.png' },
  { id: 'milk', name: 'Cow’s Milk', level: 'high', group: 'Lactose', category: 'Dairy', emoji: '🥛' },
  { id: 'ice-cream', name: 'Ice Cream', level: 'high', group: 'Lactose', category: 'Dairy', emoji: '🍨' },
  { id: 'yogurt', name: 'Regular Yogurt', level: 'high', group: 'Lactose', category: 'Dairy', emoji: '🥣', icon: './icons/yogurt.png' },
  { id: 'apple', name: 'Apple', level: 'high', group: 'Fructose', category: 'Fruit', emoji: '🍎' },
  { id: 'pear', name: 'Pear', level: 'high', group: 'Fructose', category: 'Fruit', emoji: '🍐' },
  { id: 'watermelon', name: 'Watermelon', level: 'high', group: 'Fructose', category: 'Fruit', emoji: '🍉' },
  { id: 'mango', name: 'Mango', level: 'high', group: 'Fructose', category: 'Fruit', emoji: '🥭' },
  { id: 'honey', name: 'Honey', level: 'high', group: 'Fructose', category: 'Sweeteners', emoji: '🍯' },
  { id: 'dates', name: 'Dates', level: 'high', group: 'Fructans', category: 'Fruit', emoji: '🌴', icon: './icons/dates.png' },
  { id: 'mushrooms', name: 'Mushrooms', level: 'high', group: 'Polyols', category: 'Veggies', emoji: '🍄', icon: './icons/mushrooms.png' },
  { id: 'cauliflower', name: 'Cauliflower', level: 'high', group: 'Polyols', category: 'Veggies', emoji: '🥦', icon: './icons/cauliflower.png' },
  { id: 'artichoke', name: 'Artichoke', level: 'high', group: 'Fructans', category: 'Veggies', emoji: '🥬', icon: './icons/artichoke.png' },
  { id: 'asparagus', name: 'Asparagus', level: 'high', group: 'Fructose', category: 'Veggies', emoji: '🥦', icon: './icons/asparagus.png' },
  { id: 'celery', name: 'Celery', level: 'high', group: 'Polyols', category: 'Veggies', emoji: '🥬', icon: './icons/celery.png' },
  { id: 'avocado-large', name: 'Avocado (whole)', level: 'high', group: 'Polyols', category: 'Veggies', emoji: '🥑' },
  { id: 'stone-fruit', name: 'Plum / Nectarine', level: 'high', group: 'Polyols', category: 'Fruit', emoji: '🍑', icon: './icons/plum.png' },
  { id: 'apricot', name: 'Apricot', level: 'high', group: 'Polyols', category: 'Fruit', emoji: '🍑', icon: './icons/apricot.png' },
  { id: 'beans', name: 'Black / Kidney Beans', level: 'high', group: 'GOS', category: 'Legumes', emoji: '🫘', icon: './icons/black-beans.png' },
  { id: 'lentils', name: 'Lentils', level: 'high', group: 'GOS', category: 'Legumes', emoji: '🫘', icon: './icons/lentils.png' },
  { id: 'chickpeas', name: 'Chickpeas', level: 'high', group: 'GOS', category: 'Legumes', emoji: '🫘', icon: './icons/chickpeas.png' },
  { id: 'cashews', name: 'Cashews', level: 'high', group: 'GOS', category: 'Nuts', emoji: '🥜', icon: './icons/cashews.png' },
  { id: 'pistachios', name: 'Pistachios', level: 'high', group: 'GOS', category: 'Nuts', emoji: '🥜', icon: './icons/pistachios.png' },
  { id: 'sugar-free-gum', name: 'Sugar-Free Sweeteners', level: 'high', group: 'Polyols', category: 'Sweeteners', emoji: '🍬', icon: './icons/sugar-free-gum.png' },

  // MODERATE FODMAP — Portion sensitive
  { id: 'oats', name: 'Oats (large bowl)', level: 'moderate', group: 'Fructans', category: 'Grains', emoji: '🥣', icon: './icons/oats.png' },
  { id: 'sourdough', name: 'Wheat Sourdough', level: 'moderate', group: 'Fructans', category: 'Grains', emoji: '🍞', icon: './icons/sourdough.png' },
  { id: 'avocado-small', name: 'Avocado (1/4)', level: 'moderate', group: 'Polyols', category: 'Veggies', emoji: '🥑' },
  { id: 'sweet-potato', name: 'Sweet Potato', level: 'moderate', group: 'Polyols', category: 'Veggies', emoji: '🍠', icon: './icons/yam.png' },
  { id: 'broccoli', name: 'Broccoli', level: 'moderate', group: 'Fructose', category: 'Veggies', emoji: '🥦' },
  { id: 'cabbage', name: 'Cabbage', level: 'moderate', group: 'Polyols', category: 'Veggies', emoji: '🥬', icon: './icons/cabbage.png' },
  { id: 'bell-pepper-red', name: 'Red Bell Pepper (>1/3 cup)', level: 'moderate', group: 'Fructose', category: 'Veggies', emoji: '🫑' },
  { id: 'almonds', name: 'Almonds (>10)', level: 'moderate', group: 'GOS', category: 'Nuts', emoji: '🥜', icon: './icons/almonds.png' },
  { id: 'banana-ripe', name: 'Ripe Banana', level: 'moderate', group: 'Fructans', category: 'Fruit', emoji: '🍌' },
  { id: 'coffee-milk', name: 'Coffee w/ Milk', level: 'moderate', group: 'Lactose', category: 'Drinks', emoji: '☕' },
  { id: 'oat-milk', name: 'Oat Milk', level: 'moderate', group: 'GOS', category: 'Drinks', emoji: '🥛' },
  { id: 'hummus', name: 'Hummus (small)', level: 'moderate', group: 'GOS', category: 'Legumes', emoji: '🥣', icon: './icons/hummus.png' },

  // LOW FODMAP — Generally safe
  { id: 'rice', name: 'White / Brown Rice', level: 'low', group: 'Low', category: 'Grains', emoji: '🍚' },
  { id: 'potato', name: 'Potato', level: 'low', group: 'Low', category: 'Veggies', emoji: '🥔' },
  { id: 'eggs', name: 'Eggs', level: 'low', group: 'Low', category: 'Protein', emoji: '🥚' },
  { id: 'chicken', name: 'Chicken / Turkey', level: 'low', group: 'Low', category: 'Protein', emoji: '🍗' },
  { id: 'fish', name: 'Salmon / Fish', level: 'low', group: 'Low', category: 'Protein', emoji: '🐟' },
  { id: 'tofu-firm', name: 'Firm Tofu', level: 'low', group: 'Low', category: 'Protein', emoji: '🧈', icon: './icons/tofu.png' },
  { id: 'lactose-free-milk', name: 'Lactose-Free Dairy', level: 'low', group: 'Low', category: 'Dairy', emoji: '🥛' },
  { id: 'hard-cheese', name: 'Cheddar / Parmesan', level: 'low', group: 'Low', category: 'Dairy', emoji: '🧀' },
  { id: 'carrot', name: 'Carrots', level: 'low', group: 'Low', category: 'Veggies', emoji: '🥕' },
  { id: 'cucumber', name: 'Cucumber', level: 'low', group: 'Low', category: 'Veggies', emoji: '🥒' },
  { id: 'bell-pepper-green', name: 'Green Bell Pepper', level: 'low', group: 'Low', category: 'Veggies', emoji: '🫑' },
  { id: 'spinach', name: 'Spinach', level: 'low', group: 'Low', category: 'Veggies', emoji: '🥬', icon: './icons/spinach.png' },
  { id: 'lettuce', name: 'Lettuce', level: 'low', group: 'Low', category: 'Veggies', emoji: '🥬', icon: './icons/lettuce.png' },
  { id: 'kale', name: 'Kale', level: 'low', group: 'Low', category: 'Veggies', emoji: '🥬', icon: './icons/kale.png' },
  { id: 'zucchini', name: 'Zucchini', level: 'low', group: 'Low', category: 'Veggies', emoji: '🥒', icon: './icons/zucchini.png' },
  { id: 'pumpkin', name: 'Pumpkin', level: 'low', group: 'Low', category: 'Veggies', emoji: '🎃', icon: './icons/pumpkin.png' },
  { id: 'berries', name: 'Raspberries / Berries', level: 'low', group: 'Low', category: 'Fruit', emoji: '🫐', icon: './icons/raspberries.png' },
  { id: 'banana-unripe', name: 'Unripe Banana', level: 'low', group: 'Low', category: 'Fruit', emoji: '🍌' },
  { id: 'citrus', name: 'Mandarin / Orange', level: 'low', group: 'Low', category: 'Fruit', emoji: '🍊', icon: './icons/mandarin.png' },
  { id: 'kiwi', name: 'Kiwi', level: 'low', group: 'Low', category: 'Fruit', emoji: '🥝' },
  { id: 'walnuts', name: 'Walnuts', level: 'low', group: 'Low', category: 'Nuts', emoji: '🥜', icon: './icons/walnuts.png' },
  { id: 'ginger', name: 'Ginger', level: 'low', group: 'Low', category: 'Aromatics', emoji: '🫚' },
  { id: 'gf-bread', name: 'Gluten-Free Bread', level: 'low', group: 'Low', category: 'Grains', emoji: '🍞' }
];

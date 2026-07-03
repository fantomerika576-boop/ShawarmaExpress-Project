// Ті самі дані, що в 03-ios-app/Data/MenuData.swift і 02-web-prototype/prototype.html —
// щоб демо виглядало ідентично на всіх поверхнях.

let categories = [
  { id: 'shaurma', name: 'Шаурма', sortOrder: 1 },
  { id: 'rolls', name: 'Роли', sortOrder: 2 },
  { id: 'potato', name: 'Картопля', sortOrder: 3 },
  { id: 'drinks', name: 'Напої', sortOrder: 4 },
  { id: 'sauces', name: 'Соуси', sortOrder: 5 },
  { id: 'desserts', name: 'Десерти', sortOrder: 6 },
];

let points = [
  { id: 'p1', name: 'Точка на Хрещатику', address: 'вул. Хрещатик, 22', latitude: 50.4489, longitude: 30.5238, workingHoursFrom: '10:00', workingHoursTo: '23:00', deliveryRadiusKm: 6, isActive: true },
  { id: 'p2', name: 'Точка біля ТРЦ «Гулівер»', address: 'просп. Перемоги, 58', latitude: 50.4547, longitude: 30.4938, workingHoursFrom: '10:00', workingHoursTo: '22:00', deliveryRadiusKm: 6, isActive: true },
  { id: 'p3', name: 'Точка на Оболоні', address: 'вул. Оболонська, 3', latitude: 50.5057, longitude: 30.4977, workingHoursFrom: '09:00', workingHoursTo: '23:00', deliveryRadiusKm: 6, isActive: true },
];

let menuItems = [
  { id: 'sh1', categoryId: 'shaurma', name: 'Шаурма Класична', description: 'Курка, овочі, соус на вибір', emoji: '🌯', isActive: true,
    sizes: [{ label: 'S', sublabel: '25 см', price: 99 }, { label: 'M', sublabel: '30 см', price: 129 }, { label: 'L', sublabel: '35 см', price: 159 }],
    addons: [{ name: "Додаткове м'ясо", price: 35 }, { name: 'Сир', price: 25 }, { name: 'Картопля фрі всередину', price: 20 }, { name: 'Гострий соус', price: 10 }] },
  { id: 'sh2', categoryId: 'shaurma', name: 'Шаурма Сирна', description: 'Курка, подвійний сир, соус айолі', emoji: '🧀', isActive: true,
    sizes: [{ label: 'S', sublabel: '25 см', price: 109 }, { label: 'M', sublabel: '30 см', price: 139 }, { label: 'L', sublabel: '35 см', price: 169 }],
    addons: [{ name: 'Додатковий сир', price: 30 }, { name: "Додаткове м'ясо", price: 35 }, { name: 'Гострий соус', price: 10 }] },
  { id: 'sh3', categoryId: 'shaurma', name: 'Шаурма з яловичиною', description: 'Яловичина, мариновані овочі', emoji: '🥩', isActive: true,
    sizes: [{ label: 'S', sublabel: '25 см', price: 119 }, { label: 'M', sublabel: '30 см', price: 149 }, { label: 'L', sublabel: '35 см', price: 179 }],
    addons: [{ name: "Додаткове м'ясо", price: 40 }, { name: 'Сир', price: 25 }, { name: 'Гострий соус', price: 10 }] },
  { id: 'sh4', categoryId: 'shaurma', name: 'Шаурма Вегетаріанська', description: 'Овочі гриль, фалафель, хумус', emoji: '🥬', isActive: false,
    sizes: [{ label: 'S', sublabel: '25 см', price: 89 }, { label: 'M', sublabel: '30 см', price: 109 }, { label: 'L', sublabel: '35 см', price: 129 }],
    addons: [{ name: 'Сир', price: 25 }, { name: 'Гострий соус', price: 10 }] },
  { id: 'r1', categoryId: 'rolls', name: 'Рол Каприз', description: 'Курка, сир, помідори, лаваш', emoji: '🌯', isActive: true,
    sizes: [{ label: 'Стандарт', sublabel: '', price: 109 }],
    addons: [{ name: "Додаткове м'ясо", price: 30 }, { name: 'Сир', price: 25 }] },
  { id: 'r2', categoryId: 'rolls', name: 'Рол Гострий', description: 'Курка, халапеньо, гострий соус', emoji: '🌶️', isActive: true,
    sizes: [{ label: 'Стандарт', sublabel: '', price: 115 }],
    addons: [{ name: "Додаткове м'ясо", price: 30 }, { name: 'Гострий соус', price: 10 }] },
  { id: 'p1item', categoryId: 'potato', name: 'Картопля фрі', description: 'Класична, соус на вибір', emoji: '🍟', isActive: true,
    sizes: [{ label: 'Мала', sublabel: '150 г', price: 45 }, { label: 'Велика', sublabel: '250 г', price: 69 }],
    addons: [{ name: 'Сирний соус', price: 18 }, { name: 'Бекон-крихта', price: 22 }] },
  { id: 'p2item', categoryId: 'potato', name: 'Картопля по-селянськи', description: 'З травами та спеціями', emoji: '🥔', isActive: true,
    sizes: [{ label: 'Мала', sublabel: '150 г', price: 49 }, { label: 'Велика', sublabel: '250 г', price: 75 }],
    addons: [{ name: 'Сирний соус', price: 18 }] },
  { id: 'd1', categoryId: 'drinks', name: 'Кола 0.5', description: 'Охолоджена', emoji: '🥤', isActive: true,
    sizes: [{ label: '0.5 л', sublabel: '', price: 35 }], addons: [] },
  { id: 'd2', categoryId: 'drinks', name: 'Айран', description: 'Домашній, освіжаючий', emoji: '🥛', isActive: true,
    sizes: [{ label: '0.4 л', sublabel: '', price: 32 }], addons: [] },
  { id: 'd3', categoryId: 'drinks', name: 'Морс ягідний', description: 'Журавлина та брусниця', emoji: '🧃', isActive: true,
    sizes: [{ label: '0.4 л', sublabel: '', price: 38 }], addons: [] },
  { id: 's1', categoryId: 'sauces', name: 'Соус часниковий', description: 'Домашній', emoji: '🧄', isActive: true,
    sizes: [{ label: '30 г', sublabel: '', price: 12 }], addons: [] },
  { id: 's2', categoryId: 'sauces', name: 'Соус гострий', description: 'На основі перцю чилі', emoji: '🌶️', isActive: true,
    sizes: [{ label: '30 г', sublabel: '', price: 12 }], addons: [] },
  { id: 'de1', categoryId: 'desserts', name: 'Брауні', description: 'Шоколадний, з горіхами', emoji: '🍫', isActive: true,
    sizes: [{ label: 'Порція', sublabel: '', price: 49 }], addons: [] },
  { id: 'de2', categoryId: 'desserts', name: 'Чізкейк', description: 'Класичний нью-йоркський', emoji: '🍰', isActive: true,
    sizes: [{ label: 'Порція', sublabel: '', price: 55 }], addons: [] },
];

// id-лічильники та допоміжні id-генератори
let nextOrderNumber = 1043;
function genId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

module.exports = {
  categories,
  points,
  menuItems,
  stopLists: [], // { pointId, menuItemId }
  orders: [],
  genId,
  nextOrderNumber: () => String(nextOrderNumber++),
};

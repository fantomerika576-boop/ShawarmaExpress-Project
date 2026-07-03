import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Очищення попередніх даних…');
  await prisma.orderLine.deleteMany();
  await prisma.order.deleteMany();
  await prisma.pointStopList.deleteMany();
  await prisma.addon.deleteMany();
  await prisma.sizeOption.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.point.deleteMany();

  console.log('Створення точок…');
  await prisma.point.createMany({
    data: [
      {
        name: 'Точка на Хрещатику',
        address: 'вул. Хрещатик, 22',
        latitude: 50.4489,
        longitude: 30.5238,
        workingHoursFrom: '10:00',
        workingHoursTo: '23:00',
      },
      {
        name: 'Точка біля ТРЦ «Гулівер»',
        address: 'просп. Перемоги, 58',
        latitude: 50.4547,
        longitude: 30.4938,
        workingHoursFrom: '10:00',
        workingHoursTo: '22:00',
      },
      {
        name: 'Точка на Оболоні',
        address: 'вул. Оболонська, 3',
        latitude: 50.5057,
        longitude: 30.4977,
        workingHoursFrom: '09:00',
        workingHoursTo: '23:00',
      },
    ],
  });

  console.log('Створення категорій…');
  const categoriesData = [
    { id: 'shaurma', name: 'Шаурма', sortOrder: 1 },
    { id: 'rolls', name: 'Роли', sortOrder: 2 },
    { id: 'potato', name: 'Картопля', sortOrder: 3 },
    { id: 'drinks', name: 'Напої', sortOrder: 4 },
    { id: 'sauces', name: 'Соуси', sortOrder: 5 },
    { id: 'desserts', name: 'Десерти', sortOrder: 6 },
  ];
  const categories: Record<string, string> = {};
  for (const c of categoriesData) {
    const created = await prisma.category.create({ data: { name: c.name, sortOrder: c.sortOrder } });
    categories[c.id] = created.id;
  }

  console.log('Створення позицій меню…');

  await prisma.menuItem.create({
    data: {
      categoryId: categories['shaurma'],
      name: 'Шаурма Класична',
      description: 'Курка, овочі, соус на вибір',
      sizes: {
        create: [
          { label: 'S', sublabel: '25 см', price: 99, sortOrder: 1 },
          { label: 'M', sublabel: '30 см', price: 129, sortOrder: 2 },
          { label: 'L', sublabel: '35 см', price: 159, sortOrder: 3 },
        ],
      },
      addons: {
        create: [
          { name: "Додаткове м'ясо", price: 35, sortOrder: 1 },
          { name: 'Сир', price: 25, sortOrder: 2 },
          { name: 'Картопля фрі всередину', price: 20, sortOrder: 3 },
          { name: 'Гострий соус', price: 10, sortOrder: 4 },
        ],
      },
    },
  });

  await prisma.menuItem.create({
    data: {
      categoryId: categories['shaurma'],
      name: 'Шаурма Сирна',
      description: 'Курка, подвійний сир, соус айолі',
      sizes: {
        create: [
          { label: 'S', sublabel: '25 см', price: 109, sortOrder: 1 },
          { label: 'M', sublabel: '30 см', price: 139, sortOrder: 2 },
          { label: 'L', sublabel: '35 см', price: 169, sortOrder: 3 },
        ],
      },
      addons: {
        create: [
          { name: 'Додатковий сир', price: 30, sortOrder: 1 },
          { name: "Додаткове м'ясо", price: 35, sortOrder: 2 },
          { name: 'Гострий соус', price: 10, sortOrder: 3 },
        ],
      },
    },
  });

  await prisma.menuItem.create({
    data: {
      categoryId: categories['potato'],
      name: 'Картопля фрі',
      description: 'Класична, соус на вибір',
      sizes: {
        create: [
          { label: 'Мала', sublabel: '150 г', price: 45, sortOrder: 1 },
          { label: 'Велика', sublabel: '250 г', price: 69, sortOrder: 2 },
        ],
      },
      addons: {
        create: [
          { name: 'Сирний соус', price: 18, sortOrder: 1 },
          { name: 'Бекон-крихта', price: 22, sortOrder: 2 },
        ],
      },
    },
  });

  await prisma.menuItem.create({
    data: {
      categoryId: categories['drinks'],
      name: 'Кола 0.5',
      description: 'Охолоджена',
      sizes: { create: [{ label: '0.5 л', price: 35, sortOrder: 1 }] },
    },
  });

  await prisma.menuItem.create({
    data: {
      categoryId: categories['desserts'],
      name: 'Чізкейк',
      description: 'Класичний нью-йоркський',
      sizes: { create: [{ label: 'Порція', price: 55, sortOrder: 1 }] },
    },
  });

  console.log('Готово. Для повного набору позицій — дополните по аналогии с Data/MenuData.swift.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

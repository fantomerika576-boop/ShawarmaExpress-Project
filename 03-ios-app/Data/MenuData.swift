import Foundation

/// Статичный набор данных для прототипа UI.
/// В боевой версии заменяется на MenuService (загрузка из API + локальный кеш),
/// см. архитектурное обсуждение: меню должно управляться без релиза приложения.
enum MenuData {

    static let categories: [Category] = [
        Category(id: "shaurma", name: "Шаурма"),
        Category(id: "rolls", name: "Роли"),
        Category(id: "potato", name: "Картопля"),
        Category(id: "drinks", name: "Напої"),
        Category(id: "sauces", name: "Соуси"),
        Category(id: "desserts", name: "Десерти"),
    ]

    static let points: [PickupPoint] = [
        PickupPoint(id: "p1", name: "Точка на Хрещатику", address: "вул. Хрещатик, 22", workingHours: "10:00–23:00"),
        PickupPoint(id: "p2", name: "Точка біля ТРЦ «Гулівер»", address: "просп. Перемоги, 58", workingHours: "10:00–22:00"),
        PickupPoint(id: "p3", name: "Точка на Оболоні", address: "вул. Оболонська, 3", workingHours: "09:00–23:00"),
    ]

    static let items: [MenuItem] = [
        MenuItem(
            id: "sh1", categoryId: "shaurma",
            name: "Шаурма Класична", description: "Курка, овочі, соус на вибір",
            emoji: "🌯", isOutOfStock: false,
            sizes: [
                SizeOption(label: "S", sublabel: "25 см", price: 99),
                SizeOption(label: "M", sublabel: "30 см", price: 129),
                SizeOption(label: "L", sublabel: "35 см", price: 159),
            ],
            addons: [
                Addon(name: "Додаткове м'ясо", price: 35),
                Addon(name: "Сир", price: 25),
                Addon(name: "Картопля фрі всередину", price: 20),
                Addon(name: "Гострий соус", price: 10),
            ]
        ),
        MenuItem(
            id: "sh2", categoryId: "shaurma",
            name: "Шаурма Сирна", description: "Курка, подвійний сир, соус айолі",
            emoji: "🧀", isOutOfStock: false,
            sizes: [
                SizeOption(label: "S", sublabel: "25 см", price: 109),
                SizeOption(label: "M", sublabel: "30 см", price: 139),
                SizeOption(label: "L", sublabel: "35 см", price: 169),
            ],
            addons: [
                Addon(name: "Додатковий сир", price: 30),
                Addon(name: "Додаткове м'ясо", price: 35),
                Addon(name: "Гострий соус", price: 10),
            ]
        ),
        MenuItem(
            id: "sh3", categoryId: "shaurma",
            name: "Шаурма з яловичиною", description: "Яловичина, мариновані овочі",
            emoji: "🥩", isOutOfStock: false,
            sizes: [
                SizeOption(label: "S", sublabel: "25 см", price: 119),
                SizeOption(label: "M", sublabel: "30 см", price: 149),
                SizeOption(label: "L", sublabel: "35 см", price: 179),
            ],
            addons: [
                Addon(name: "Додаткове м'ясо", price: 40),
                Addon(name: "Сир", price: 25),
                Addon(name: "Гострий соус", price: 10),
            ]
        ),
        MenuItem(
            id: "sh4", categoryId: "shaurma",
            name: "Шаурма Вегетаріанська", description: "Овочі гриль, фалафель, хумус",
            emoji: "🥬", isOutOfStock: true,
            sizes: [
                SizeOption(label: "S", sublabel: "25 см", price: 89),
                SizeOption(label: "M", sublabel: "30 см", price: 109),
                SizeOption(label: "L", sublabel: "35 см", price: 129),
            ],
            addons: [
                Addon(name: "Сир", price: 25),
                Addon(name: "Гострий соус", price: 10),
            ]
        ),
        MenuItem(
            id: "r1", categoryId: "rolls",
            name: "Рол Каприз", description: "Курка, сир, помідори, лаваш",
            emoji: "🌯", isOutOfStock: false,
            sizes: [SizeOption(label: "Стандарт", sublabel: nil, price: 109)],
            addons: [
                Addon(name: "Додаткове м'ясо", price: 30),
                Addon(name: "Сир", price: 25),
            ]
        ),
        MenuItem(
            id: "r2", categoryId: "rolls",
            name: "Рол Гострий", description: "Курка, халапеньо, гострий соус",
            emoji: "🌶️", isOutOfStock: false,
            sizes: [SizeOption(label: "Стандарт", sublabel: nil, price: 115)],
            addons: [
                Addon(name: "Додаткове м'ясо", price: 30),
                Addon(name: "Гострий соус", price: 10),
            ]
        ),
        MenuItem(
            id: "p1", categoryId: "potato",
            name: "Картопля фрі", description: "Класична, соус на вибір",
            emoji: "🍟", isOutOfStock: false,
            sizes: [
                SizeOption(label: "Мала", sublabel: "150 г", price: 45),
                SizeOption(label: "Велика", sublabel: "250 г", price: 69),
            ],
            addons: [
                Addon(name: "Сирний соус", price: 18),
                Addon(name: "Бекон-крихта", price: 22),
            ]
        ),
        MenuItem(
            id: "p2", categoryId: "potato",
            name: "Картопля по-селянськи", description: "З травами та спеціями",
            emoji: "🥔", isOutOfStock: false,
            sizes: [
                SizeOption(label: "Мала", sublabel: "150 г", price: 49),
                SizeOption(label: "Велика", sublabel: "250 г", price: 75),
            ],
            addons: [Addon(name: "Сирний соус", price: 18)]
        ),
        MenuItem(
            id: "d1", categoryId: "drinks",
            name: "Кола 0.5", description: "Охолоджена",
            emoji: "🥤", isOutOfStock: false,
            sizes: [SizeOption(label: "0.5 л", sublabel: nil, price: 35)],
            addons: []
        ),
        MenuItem(
            id: "d2", categoryId: "drinks",
            name: "Айран", description: "Домашній, освіжаючий",
            emoji: "🥛", isOutOfStock: false,
            sizes: [SizeOption(label: "0.4 л", sublabel: nil, price: 32)],
            addons: []
        ),
        MenuItem(
            id: "d3", categoryId: "drinks",
            name: "Морс ягідний", description: "Журавлина та брусниця",
            emoji: "🧃", isOutOfStock: false,
            sizes: [SizeOption(label: "0.4 л", sublabel: nil, price: 38)],
            addons: []
        ),
        MenuItem(
            id: "s1", categoryId: "sauces",
            name: "Соус часниковий", description: "Домашній",
            emoji: "🧄", isOutOfStock: false,
            sizes: [SizeOption(label: "30 г", sublabel: nil, price: 12)],
            addons: []
        ),
        MenuItem(
            id: "s2", categoryId: "sauces",
            name: "Соус гострий", description: "На основі перцю чилі",
            emoji: "🌶️", isOutOfStock: false,
            sizes: [SizeOption(label: "30 г", sublabel: nil, price: 12)],
            addons: []
        ),
        MenuItem(
            id: "de1", categoryId: "desserts",
            name: "Брауні", description: "Шоколадний, з горіхами",
            emoji: "🍫", isOutOfStock: false,
            sizes: [SizeOption(label: "Порція", sublabel: nil, price: 49)],
            addons: []
        ),
        MenuItem(
            id: "de2", categoryId: "desserts",
            name: "Чізкейк", description: "Класичний нью-йоркський",
            emoji: "🍰", isOutOfStock: false,
            sizes: [SizeOption(label: "Порція", sublabel: nil, price: 55)],
            addons: []
        ),
    ]

    static func items(for categoryId: String) -> [MenuItem] {
        items.filter { $0.categoryId == categoryId }
    }
}

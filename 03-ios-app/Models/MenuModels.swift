import Foundation

struct Category: Identifiable, Hashable {
    let id: String
    let name: String
}

struct SizeOption: Identifiable, Hashable {
    let id = UUID()
    let label: String       // "S", "M", "L" или "Стандарт"
    let sublabel: String?   // "25 см" и т.п., может отсутствовать
    let price: Int          // цена в гривнах (копейки не используем на этом этапе)
}

struct Addon: Identifiable, Hashable {
    let id = UUID()
    let name: String
    let price: Int
}

struct MenuItem: Identifiable, Hashable {
    let id: String
    let categoryId: String
    let name: String
    let description: String
    let emoji: String        // временная замена фото до подключения реальных изображений
    let isOutOfStock: Bool
    let sizes: [SizeOption]
    let addons: [Addon]

    var startingPrice: Int { sizes.first?.price ?? 0 }
}

struct PickupPoint: Identifiable, Hashable {
    let id: String
    let name: String
    let address: String
    let workingHours: String
}

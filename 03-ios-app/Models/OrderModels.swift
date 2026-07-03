import Foundation

enum FulfillmentMode: String, CaseIterable {
    case pickup = "Самовивіз"
    case delivery = "Доставка"
}

enum PaymentMethod: String, CaseIterable {
    case card = "Карткою в застосунку"
    case applePay = "Apple Pay"
    case cash = "При отриманні"
}

/// Стадии заказа — совпадают с флоу из ТЗ: принят / готовится / готов / в пути (или ждёт на точке)
enum OrderStatus: Int, CaseIterable {
    case accepted = 0
    case preparing = 1
    case ready = 2
    case final = 3 // "в дорозі" для доставки или "забирайте" для самовывоза

    func label(for mode: FulfillmentMode) -> String {
        switch self {
        case .accepted: return "Прийнято"
        case .preparing: return "Готується"
        case .ready: return "Готово"
        case .final: return mode == .delivery ? "В дорозі" : "Чекає на вас"
        }
    }

    func stamp(for mode: FulfillmentMode) -> String {
        switch self {
        case .accepted: return "ПРИЙНЯТО"
        case .preparing: return "ГОТУЄТЬСЯ"
        case .ready: return "ГОТОВО"
        case .final: return mode == .delivery ? "В ДОРОЗІ" : "ЗАБИРАЙТЕ"
        }
    }
}

struct OrderLine: Identifiable, Hashable {
    let id = UUID()
    let name: String
    let price: Int
}

struct Order: Identifiable, Hashable {
    let id: String                 // например "#1043"
    let date: String
    var status: OrderStatus
    let mode: FulfillmentMode
    let place: String              // адрес доставки или название точки самовывоза
    let lines: [OrderLine]
    let total: Int

    var itemsSummary: String {
        lines.map { $0.name }.joined(separator: ", ")
    }
}

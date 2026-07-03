import Foundation

struct CartItem: Identifiable, Hashable {
    let id = UUID()
    let menuItem: MenuItem
    var selectedSize: SizeOption
    var selectedAddons: [Addon]
    var quantity: Int

    /// Цена одной единицы с учётом размера и добавок
    var unitPrice: Int {
        selectedSize.price + selectedAddons.reduce(0) { $0 + $1.price }
    }

    var totalPrice: Int { unitPrice * quantity }

    /// Короткое текстовое описание модификаторов для отображения в корзине/чеке
    var modifiersDescription: String {
        var parts: [String] = []
        if selectedSize.label != "Стандарт" { parts.append(selectedSize.label) }
        parts.append(contentsOf: selectedAddons.map { $0.name })
        return parts.isEmpty ? "Без добавок" : parts.joined(separator: " · ")
    }
}

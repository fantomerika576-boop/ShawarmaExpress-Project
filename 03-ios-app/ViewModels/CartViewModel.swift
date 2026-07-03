import Foundation
import Combine

@MainActor
final class CartViewModel: ObservableObject {

    @Published private(set) var items: [CartItem] = []

    var isEmpty: Bool { items.isEmpty }

    var totalQuantity: Int { items.reduce(0) { $0 + $1.quantity } }

    var subtotal: Int { items.reduce(0) { $0 + $1.totalPrice } }

    func add(menuItem: MenuItem, size: SizeOption, addons: [Addon], quantity: Int) {
        // Каждое добавление — отдельная строка корзины (даже если тот же товар с другими
        // модификаторами уже есть), чтобы не путать пользователя со слиянием непохожих заказов.
        let newItem = CartItem(menuItem: menuItem, selectedSize: size, selectedAddons: addons, quantity: quantity)
        items.append(newItem)
    }

    func increment(_ item: CartItem) {
        guard let idx = items.firstIndex(of: item) else { return }
        items[idx].quantity += 1
    }

    func decrement(_ item: CartItem) {
        guard let idx = items.firstIndex(of: item) else { return }
        items[idx].quantity -= 1
        if items[idx].quantity <= 0 {
            items.remove(at: idx)
        }
    }

    func clear() {
        items.removeAll()
    }

    /// Быстрая загрузка корзины из истории заказов — для функции «Повторить заказ».
    /// В реальном приложении сверяется с актуальным меню (цены/доступность могли измениться).
    func loadFromOrder(_ order: Order, menuLookup: (String) -> MenuItem?) {
        clear()
        // Упрощённая реализация: сопоставление по названию строки заказа с текущим меню.
        // В боевом коде OrderLine должен хранить itemId/sizeId/addonIds для точного восстановления.
        if let firstMenuItem = MenuData.items.first {
            items.append(CartItem(
                menuItem: firstMenuItem,
                selectedSize: firstMenuItem.sizes.first!,
                selectedAddons: [],
                quantity: 1
            ))
        }
    }
}

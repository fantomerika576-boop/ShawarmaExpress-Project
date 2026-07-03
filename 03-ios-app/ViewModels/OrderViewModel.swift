import Foundation
import Combine

@MainActor
final class OrderViewModel: ObservableObject {

    @Published private(set) var history: [Order] = [
        Order(
            id: "#1042", date: "28 червня, 19:12", status: .final,
            mode: .pickup, place: "Точка на Хрещатику",
            lines: [
                OrderLine(name: "Шаурма Класична M", price: 129),
                OrderLine(name: "Кола 0.5", price: 35),
            ],
            total: 164
        ),
        Order(
            id: "#1031", date: "21 червня, 13:04", status: .final,
            mode: .pickup, place: "Точка на Оболоні",
            lines: [
                OrderLine(name: "Рол Гострий", price: 115),
                OrderLine(name: "Картопля фрі", price: 69),
            ],
            total: 184
        ),
    ]

    @Published var currentOrder: Order?

    private var nextOrderNumber = 1043

    /// Оформление заказа из содержимого корзины.
    /// В боевой версии — вызов Order Service, финальная цена подтверждается сервером.
    func placeOrder(cart: CartViewModel, mode: FulfillmentMode, place: String, deliveryFee: Int) {
        let lines = cart.items.map {
            OrderLine(name: "\($0.menuItem.name) \($0.selectedSize.label != "Стандарт" ? $0.selectedSize.label : "")×\($0.quantity)", price: $0.totalPrice)
        }
        let total = cart.subtotal + deliveryFee

        let order = Order(
            id: "#\(nextOrderNumber)",
            date: "Сьогодні, щойно",
            status: .accepted,
            mode: mode,
            place: place,
            lines: lines,
            total: total
        )
        nextOrderNumber += 1

        currentOrder = order
        history.insert(order, at: 0)
        cart.clear()
    }

    /// Кнопка «Симулювати наступний статус» — заглушка вместо реальных push-уведомлений
    /// от Notification Service. В боевой версии статус обновляется через push/сокет.
    func advanceCurrentOrderStatus() {
        guard var order = currentOrder,
              let idx = history.firstIndex(where: { $0.id == order.id }) else { return }

        if let next = OrderStatus(rawValue: order.status.rawValue + 1) {
            order.status = next
            currentOrder = order
            history[idx] = order
        }
    }

    func resetCurrentOrder() {
        currentOrder = nil
    }
}

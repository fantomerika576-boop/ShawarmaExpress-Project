import SwiftUI

@main
struct ShaurmaExpressApp: App {

    // Глобальные сервисы уровня приложения — прокидываются через environmentObject,
    // чтобы любой экран мог обратиться к корзине и текущему заказу.
    @StateObject private var cartVM = CartViewModel()
    @StateObject private var orderVM = OrderViewModel()

    var body: some Scene {
        WindowGroup {
            RootTabView()
                .environmentObject(cartVM)
                .environmentObject(orderVM)
                .tint(AppTheme.flame)
        }
    }
}

import SwiftUI

struct RootTabView: View {
    @EnvironmentObject var cart: CartViewModel

    var body: some View {
        TabView {
            MenuView()
                .tabItem { Label("Меню", systemImage: "list.bullet.rectangle") }

            CartView()
                .tabItem { Label("Кошик", systemImage: "bag") }
                .badge(cart.totalQuantity > 0 ? cart.totalQuantity : 0)

            OrdersHistoryView()
                .tabItem { Label("Замовлення", systemImage: "doc.text") }

            ProfileView()
                .tabItem { Label("Профіль", systemImage: "person.circle") }
        }
    }
}

#Preview {
    RootTabView()
        .environmentObject(CartViewModel())
        .environmentObject(OrderViewModel())
}

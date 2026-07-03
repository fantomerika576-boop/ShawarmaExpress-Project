import SwiftUI

struct OrdersHistoryView: View {
    @EnvironmentObject var orderVM: OrderViewModel
    @EnvironmentObject var cart: CartViewModel
    @State private var showRepeatedToast = false

    var body: some View {
        NavigationStack {
            ScrollView {
                if orderVM.history.isEmpty {
                    EmptyState(emoji: "📋", title: "Замовлень поки немає", text: "")
                } else {
                    VStack(spacing: 12) {
                        ForEach(orderVM.history) { order in
                            OrderHistoryCard(order: order) {
                                cart.loadFromOrder(order) { id in MenuData.items.first(where: { $0.id == id }) }
                                showRepeatedToast = true
                            }
                        }
                    }
                    .padding(20)
                }
            }
            .background(AppTheme.bgCream.ignoresSafeArea())
            .navigationTitle("Замовлення")
            .overlay(alignment: .bottom) {
                if showRepeatedToast {
                    Text("Замовлення повторено — перевірте кошик")
                        .font(.system(size: 12.5, weight: .semibold))
                        .foregroundColor(.white)
                        .padding(.horizontal, 16).padding(.vertical, 12)
                        .background(AppTheme.ink)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .padding(.bottom, 20)
                        .transition(.opacity)
                        .task {
                            try? await Task.sleep(nanoseconds: 1_600_000_000)
                            showRepeatedToast = false
                        }
                }
            }
        }
    }
}

private struct OrderHistoryCard: View {
    let order: Order
    let onRepeat: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("\(order.date) · \(order.id)").font(.system(size: 11)).foregroundColor(AppTheme.inkSoft)
                Spacer()
                Text(order.status == .final ? "Виконано" : "В обробці")
                    .font(.system(size: 10, weight: .heavy))
                    .foregroundColor(AppTheme.success)
            }
            Text(order.itemsSummary).font(.system(size: 12.5)).foregroundColor(AppTheme.ink).lineLimit(2)
            HStack {
                Text(formatPrice(order.total)).font(AppTheme.Font.mono(13, weight: .bold))
                Spacer()
                Button("Повторити", action: onRepeat)
                    .font(.system(size: 11, weight: .heavy))
                    .foregroundColor(AppTheme.ink)
                    .padding(.horizontal, 13).padding(.vertical, 7)
                    .overlay(Capsule().stroke(AppTheme.ink, lineWidth: 1.5))
            }
        }
        .padding(14)
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(AppTheme.line, lineWidth: 1))
    }
}

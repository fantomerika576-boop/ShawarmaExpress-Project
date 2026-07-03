import SwiftUI

struct CartView: View {
    @EnvironmentObject var cart: CartViewModel
    @State private var showCheckout = false

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                if cart.isEmpty {
                    ScrollView {
                        EmptyState(
                            emoji: "🛍️",
                            title: "Поки що порожньо",
                            text: "Загляньте в меню та зберіть замовлення — улюблену шаурму можна налаштувати під себе."
                        )
                    }
                } else {
                    ScrollView {
                        VStack(alignment: .leading, spacing: 0) {
                            ForEach(cart.items) { item in
                                CartRow(item: item)
                                Divider().overlay(AppTheme.line)
                            }
                            summaryBlock
                        }
                    }

                    bottomBar
                }
            }
            .background(AppTheme.bgCream.ignoresSafeArea())
            .navigationTitle("Кошик")
            .fullScreenCover(isPresented: $showCheckout) {
                CheckoutView()
            }
        }
    }

    private var summaryBlock: some View {
        VStack(spacing: 6) {
            HStack {
                Text("Сума позицій").foregroundColor(AppTheme.inkSoft)
                Spacer()
                Text(formatPrice(cart.subtotal))
            }
            HStack {
                Text("Доставка").foregroundColor(AppTheme.inkSoft)
                Spacer()
                Text("Розрахується на наст. кроці").foregroundColor(AppTheme.inkSoft)
            }
            Divider().overlay(AppTheme.line).padding(.vertical, 4)
            HStack {
                Text("Разом").fontWeight(.heavy)
                Spacer()
                Text(formatPrice(cart.subtotal)).font(AppTheme.Font.mono(14.5, weight: .bold))
            }
        }
        .font(.system(size: 12.5))
        .foregroundColor(AppTheme.ink)
        .padding(16)
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(AppTheme.line, lineWidth: 1))
        .padding(16)
    }

    private var bottomBar: some View {
        VStack {
            PrimaryButton("Оформити замовлення", trailing: formatPrice(cart.subtotal)) {
                showCheckout = true
            }
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 14)
        .background(AppTheme.paper)
        .overlay(Divider().overlay(AppTheme.line), alignment: .top)
    }
}

private struct CartRow: View {
    @EnvironmentObject var cart: CartViewModel
    let item: CartItem

    var body: some View {
        HStack(spacing: 12) {
            ZStack {
                RoundedRectangle(cornerRadius: 12).fill(Color.orange.opacity(0.12)).frame(width: 52, height: 52)
                Text(item.menuItem.emoji).font(.system(size: 24))
            }
            VStack(alignment: .leading, spacing: 2) {
                Text(item.menuItem.name).font(.system(size: 13, weight: .bold)).foregroundColor(AppTheme.ink)
                Text(item.modifiersDescription).font(.system(size: 11)).foregroundColor(AppTheme.inkSoft)
            }
            Spacer()
            VStack(alignment: .trailing, spacing: 6) {
                Text(formatPrice(item.totalPrice)).font(AppTheme.Font.mono(13, weight: .bold))
                HStack(spacing: 8) {
                    Button { cart.decrement(item) } label: {
                        Text("−").font(.system(size: 14, weight: .heavy))
                    }
                    Text("\(item.quantity)").font(AppTheme.Font.mono(12))
                    Button { cart.increment(item) } label: {
                        Text("+").font(.system(size: 14, weight: .heavy))
                    }
                }
                .padding(.horizontal, 8)
                .padding(.vertical, 3)
                .background(Color(hex: "F2ECE1"))
                .clipShape(RoundedRectangle(cornerRadius: 9))
                .foregroundColor(AppTheme.ink)
            }
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 12)
    }
}

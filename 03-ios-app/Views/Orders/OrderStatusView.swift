import SwiftUI

struct OrderStatusView: View {
    @EnvironmentObject var orderVM: OrderViewModel
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ScrollView {
                if let order = orderVM.currentOrder {
                    VStack(spacing: 16) {
                        ticket(order)
                        etaCard(order)

                        Button("Симулювати: наступний статус →") {
                            orderVM.advanceCurrentOrderStatus()
                        }
                        .font(.system(size: 13.5, weight: .heavy))
                        .foregroundColor(AppTheme.ink)
                        .padding(.vertical, 14)
                        .frame(maxWidth: .infinity)
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(AppTheme.ink, lineWidth: 1.5))
                        .padding(.horizontal, 20)
                        .disabled(order.status == .final)
                        .opacity(order.status == .final ? 0.4 : 1)
                    }
                    .padding(.top, 16)
                }
            }
            .background(AppTheme.bgCream.ignoresSafeArea())
            .navigationTitle("Статус замовлення")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("До меню") {
                        orderVM.resetCurrentOrder()
                        dismiss()
                    }
                }
            }
        }
    }

    private func ticket(_ order: Order) -> some View {
        VStack(spacing: 16) {
            VStack(spacing: 4) {
                Text("ЗАМОВЛЕННЯ").font(AppTheme.Font.mono(11)).tracking(1.5).foregroundColor(AppTheme.inkSoft)
                Text(order.id).font(AppTheme.Font.display(25)).foregroundColor(AppTheme.ink)
                Text(order.status.stamp(for: order.mode))
                    .font(AppTheme.Font.display(12.5))
                    .tracking(0.8)
                    .foregroundColor(AppTheme.flameDark)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 6)
                    .overlay(RoundedRectangle(cornerRadius: 6).stroke(AppTheme.flame, lineWidth: 2.5))
                    .rotationEffect(.degrees(-3))
                    .padding(.top, 4)
            }

            stepsRow(order)

            VStack(spacing: 4) {
                Divider().overlay(AppTheme.line).padding(.vertical, 4)
                ForEach(order.lines) { line in
                    HStack {
                        Text(line.name).foregroundColor(AppTheme.inkSoft)
                        Spacer()
                        Text(formatPrice(line.price)).font(AppTheme.Font.mono(11.5, weight: .bold)).foregroundColor(AppTheme.ink)
                    }
                }
                Divider().overlay(AppTheme.line).padding(.vertical, 4)
                ticketLine("Спосіб отримання", order.mode.rawValue)
                ticketLine(order.mode == .delivery ? "Адреса" : "Точка", order.place)
                ticketLine("Разом", formatPrice(order.total))
            }
            .font(.system(size: 11.5))
        }
        .padding(20)
        .background(AppTheme.paper)
        .clipShape(RoundedRectangle(cornerRadius: 4))
        .shadow(color: .black.opacity(0.12), radius: 20, y: 10)
        .padding(.horizontal, 20)
    }

    private func ticketLine(_ label: String, _ value: String) -> some View {
        HStack {
            Text(label).foregroundColor(AppTheme.inkSoft)
            Spacer()
            Text(value).fontWeight(.bold).foregroundColor(AppTheme.ink)
        }
    }

    private func stepsRow(_ order: Order) -> some View {
        HStack(spacing: 0) {
            ForEach(OrderStatus.allCases, id: \.self) { step in
                VStack(spacing: 6) {
                    ZStack {
                        Circle()
                            .fill(color(for: step, current: order.status))
                            .frame(width: 26, height: 26)
                        if step.rawValue < order.status.rawValue {
                            Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)).foregroundColor(.white)
                        } else {
                            Text("\(step.rawValue + 1)").font(.system(size: 11, weight: .bold)).foregroundColor(.white)
                        }
                    }
                    Text(step.label(for: order.mode))
                        .font(.system(size: 9, weight: .bold))
                        .foregroundColor(step.rawValue <= order.status.rawValue ? AppTheme.ink : AppTheme.inkSoft)
                        .multilineTextAlignment(.center)
                }
                .frame(maxWidth: .infinity)
            }
        }
    }

    private func color(for step: OrderStatus, current: OrderStatus) -> Color {
        if step.rawValue < current.rawValue { return AppTheme.success }
        if step.rawValue == current.rawValue { return AppTheme.flame }
        return AppTheme.line
    }

    private func etaCard(_ order: Order) -> some View {
        HStack(spacing: 12) {
            Text("⏱️").font(.system(size: 24))
            VStack(alignment: .leading, spacing: 2) {
                Text(order.status == .final
                     ? (order.mode == .delivery ? "Кур'єр вже в дорозі до вас" : "Замовлення чекає на вас на точці")
                     : "Орієнтовно готово за 12–15 хв")
                    .font(.system(size: 12.5, weight: .bold)).foregroundColor(AppTheme.ink)
                Text("Повідомимо push-сповіщенням при зміні статусу")
                    .font(.system(size: 11)).foregroundColor(AppTheme.inkSoft)
            }
            Spacer()
        }
        .padding(14)
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).stroke(AppTheme.line, lineWidth: 1))
        .padding(.horizontal, 20)
    }
}

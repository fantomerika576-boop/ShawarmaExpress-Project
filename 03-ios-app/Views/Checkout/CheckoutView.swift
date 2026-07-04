import SwiftUI

struct CheckoutView: View {
    @EnvironmentObject var cart: CartViewModel
    @EnvironmentObject var orderVM: OrderViewModel
    @Environment(\.dismiss) private var dismiss

    @State private var mode: FulfillmentMode = .pickup
    @State private var selectedPointId = MenuData.points.first!.id
    @State private var address = ""
    @State private var name = ""
    @State private var phone = ""
    @State private var payment: PaymentMethod = .card
    @State private var showOrderStatus = false

    private let deliveryFee = 39

    private var currentFee: Int { mode == .delivery ? deliveryFee : 0 }
    private var total: Int { cart.subtotal + currentFee }

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                ScrollView {
                    VStack(alignment: .leading, spacing: 20) {
                        modeToggle

                        if mode == .pickup {
                            pickupSection
                        } else {
                            deliverySection
                        }

                        contactsSection
                        paymentSection
                        summaryBlock
                    }
                    .padding(.top, 12)
                }

                bottomBar
            }
            .background(AppTheme.bgCream.ignoresSafeArea())
            .navigationTitle("Оформлення")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Назад") { dismiss() }
                }
            }
            .fullScreenCover(isPresented: $showOrderStatus, onDismiss: { dismiss() }) {
                OrderStatusView()
            }
        }
    }

    private var modeToggle: some View {
        HStack(spacing: 8) {
            ForEach(FulfillmentMode.allCases, id: \.self) { option in
                Button {
                    mode = option
                } label: {
                    Text(option.rawValue)
                        .font(.system(size: 13, weight: .bold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                        .foregroundColor(mode == option ? .white : AppTheme.inkSoft)
                        .background(mode == option ? AppTheme.ink : Color.white)
                        .clipShape(RoundedRectangle(cornerRadius: 13))
                        .overlay(RoundedRectangle(cornerRadius: 13).stroke(mode == option ? Color.clear : AppTheme.line, lineWidth: 1.5))
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 20)
    }

    private var pickupSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            GroupLabel(text: "Оберіть точку").padding(.horizontal, 20)
            ForEach(MenuData.points) { point in
                Button {
                    selectedPointId = point.id
                } label: {
                    VStack(alignment: .leading, spacing: 3) {
                        Text(point.name).font(.system(size: 13, weight: .bold)).foregroundColor(AppTheme.ink)
                        Text("\(point.address) · \(point.workingHours)")
                            .font(.system(size: 11)).foregroundColor(AppTheme.inkSoft)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(14)
                    .background(selectedPointId == point.id ? Color(hex: "FFF3EE") : Color.white)
                    .clipShape(RoundedRectangle(cornerRadius: 14))
                    .overlay(RoundedRectangle(cornerRadius: 14).stroke(selectedPointId == point.id ? AppTheme.flame : AppTheme.line, lineWidth: 1.5))
                }
                .buttonStyle(.plain)
                .padding(.horizontal, 20)
            }
        }
    }

    private var deliverySection: some View {
        VStack(alignment: .leading, spacing: 8) {
            GroupLabel(text: "Адреса доставки")
            TextField("Вулиця, будинок, квартира", text: $address)
                .textFieldStyle()
            Text("Доставляємо в радіусі 6 км від найближчої точки")
                .font(.system(size: 11)).foregroundColor(AppTheme.inkSoft)
        }
        .padding(.horizontal, 20)
    }

    private var contactsSection: some View {
        VStack(alignment: .leading, spacing: 8) {
            GroupLabel(text: "Контакти *")
            TextField("Ім'я *", text: $name).textFieldStyle()
            TextField("+380 __ ___ __ __ *", text: $phone)
                .keyboardType(.phonePad)
                .textFieldStyle()
            Text("* Обов'язково для оформлення замовлення")
                .font(.system(size: 11)).foregroundColor(AppTheme.inkSoft)
        }
        .padding(.horizontal, 20)
    }

    private var paymentSection: some View {
        VStack(alignment: .leading, spacing: 9) {
            GroupLabel(text: "Оплата")
            ForEach(PaymentMethod.allCases, id: \.self) { method in
                Button {
                    payment = method
                } label: {
                    HStack(spacing: 12) {
                        Circle()
                            .strokeBorder(payment == method ? AppTheme.flame : AppTheme.line, lineWidth: 1.5)
                            .background(Circle().fill(payment == method ? AppTheme.flame : .clear).padding(4.5))
                            .frame(width: 18, height: 18)
                        Text(method.rawValue).font(.system(size: 13, weight: .semibold)).foregroundColor(AppTheme.ink)
                        Spacer()
                    }
                    .padding(13)
                    .background(payment == method ? Color(hex: "FFF3EE") : Color.white)
                    .clipShape(RoundedRectangle(cornerRadius: 13))
                    .overlay(RoundedRectangle(cornerRadius: 13).stroke(payment == method ? AppTheme.flame : AppTheme.line, lineWidth: 1.5))
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, 20)
    }

    private var summaryBlock: some View {
        VStack(spacing: 6) {
            HStack { Text("Сума позицій").foregroundColor(AppTheme.inkSoft); Spacer(); Text(formatPrice(cart.subtotal)) }
            HStack { Text("Доставка").foregroundColor(AppTheme.inkSoft); Spacer(); Text(currentFee > 0 ? formatPrice(currentFee) : "—") }
            Divider().overlay(AppTheme.line).padding(.vertical, 4)
            HStack { Text("Разом").fontWeight(.heavy); Spacer(); Text(formatPrice(total)).font(AppTheme.Font.mono(14.5, weight: .bold)) }
        }
        .font(.system(size: 12.5))
        .foregroundColor(AppTheme.ink)
        .padding(16)
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: 16))
        .overlay(RoundedRectangle(cornerRadius: 16).stroke(AppTheme.line, lineWidth: 1))
        .padding(.horizontal, 16)
        .padding(.bottom, 16)
    }

    private var isContactValid: Bool {
        !name.trimmingCharacters(in: .whitespaces).isEmpty
            && phone.filter(\.isNumber).count >= 10
    }

    private var bottomBar: some View {
        let title = payment == .cash ? "Підтвердити замовлення" : "Оплатити"
        return VStack(spacing: 8) {
            if !isContactValid {
                Text("Вкажіть ім'я та коректний номер телефону, щоб оформити замовлення")
                    .font(.system(size: 11.5))
                    .foregroundColor(AppTheme.flameDark)
                    .multilineTextAlignment(.center)
            }
            PrimaryButton(title, trailing: formatPrice(total)) {
                guard isContactValid else { return }
                let place: String
                if mode == .delivery {
                    place = address.isEmpty ? "Адресу не вказано" : address
                } else {
                    place = MenuData.points.first(where: { $0.id == selectedPointId })?.name ?? ""
                }
                orderVM.placeOrder(cart: cart, mode: mode, place: place, deliveryFee: currentFee)
                showOrderStatus = true
            }
            .opacity(isContactValid ? 1 : 0.5)
            .disabled(!isContactValid)
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 14)
        .background(AppTheme.paper)
        .overlay(Divider().overlay(AppTheme.line), alignment: .top)
    }
}

private extension View {
    func textFieldStyle() -> some View {
        self
            .padding(13)
            .background(Color.white)
            .clipShape(RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(AppTheme.line, lineWidth: 1.5))
            .font(.system(size: 13.5))
    }
}

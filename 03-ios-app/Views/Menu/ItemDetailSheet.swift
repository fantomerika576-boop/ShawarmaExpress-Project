import SwiftUI

struct ItemDetailSheet: View {
    let item: MenuItem

    @EnvironmentObject var cart: CartViewModel
    @Environment(\.dismiss) private var dismiss

    @State private var selectedSizeIndex = 0
    @State private var selectedAddonIndices: Set<Int> = []
    @State private var quantity = 1

    private var unitPrice: Int {
        let sizePrice = item.sizes[selectedSizeIndex].price
        let addonsPrice = selectedAddonIndices.reduce(0) { $0 + item.addons[$1].price }
        return sizePrice + addonsPrice
    }
    private var totalPrice: Int { unitPrice * quantity }

    var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    ZStack {
                        RoundedRectangle(cornerRadius: 16).fill(Color.orange.opacity(0.12)).frame(height: 150)
                        Text(item.emoji).font(.system(size: 64))
                    }

                    VStack(alignment: .leading, spacing: 4) {
                        Text(item.name).font(AppTheme.Font.display(18)).foregroundColor(AppTheme.ink)
                        Text(item.description).font(.system(size: 12.5)).foregroundColor(AppTheme.inkSoft)
                    }

                    if item.sizes.count > 1 {
                        VStack(alignment: .leading, spacing: 9) {
                            GroupLabel(text: "Розмір")
                            HStack(spacing: 8) {
                                ForEach(item.sizes.indices, id: \.self) { idx in
                                    sizePill(idx)
                                }
                            }
                        }
                    }

                    if !item.addons.isEmpty {
                        VStack(alignment: .leading, spacing: 0) {
                            GroupLabel(text: "Добавки").padding(.bottom, 9)
                            ForEach(item.addons.indices, id: \.self) { idx in
                                addonRow(idx)
                                if idx < item.addons.count - 1 {
                                    Divider().overlay(AppTheme.line)
                                }
                            }
                        }
                    }

                    HStack {
                        GroupLabel(text: "Кількість")
                        Spacer()
                        QuantityStepper(quantity: $quantity)
                    }
                    .padding(.top, 6)
                }
                .padding(.horizontal, 22)
                .padding(.top, 6)
            }

            Divider().overlay(AppTheme.line)

            PrimaryButton("Додати в кошик", trailing: formatPrice(totalPrice)) {
                cart.add(
                    menuItem: item,
                    size: item.sizes[selectedSizeIndex],
                    addons: selectedAddonIndices.sorted().map { item.addons[$0] },
                    quantity: quantity
                )
                dismiss()
            }
            .padding(.horizontal, 22)
            .padding(.top, 14)
            .padding(.bottom, 18)
        }
        .background(AppTheme.paper.ignoresSafeArea())
    }

    private func sizePill(_ idx: Int) -> some View {
        let size = item.sizes[idx]
        let isActive = selectedSizeIndex == idx
        return Button {
            selectedSizeIndex = idx
        } label: {
            VStack(spacing: 2) {
                Text(size.label).font(.system(size: 12.5, weight: .bold))
                if let sub = size.sublabel {
                    Text(sub).font(AppTheme.Font.mono(10.5, weight: .semibold))
                }
                Text(formatPrice(size.price)).font(AppTheme.Font.mono(10.5, weight: .semibold))
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 10)
            .foregroundColor(isActive ? AppTheme.flameDark : AppTheme.ink)
            .background(isActive ? Color(hex: "FFF3EE") : Color.white)
            .clipShape(RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(isActive ? AppTheme.flame : AppTheme.line, lineWidth: 1.5))
        }
        .buttonStyle(.plain)
    }

    private func addonRow(_ idx: Int) -> some View {
        let addon = item.addons[idx]
        let isChecked = selectedAddonIndices.contains(idx)
        return Button {
            if isChecked { selectedAddonIndices.remove(idx) } else { selectedAddonIndices.insert(idx) }
        } label: {
            HStack {
                ZStack {
                    RoundedRectangle(cornerRadius: 6)
                        .fill(isChecked ? AppTheme.flame : Color.white)
                        .overlay(RoundedRectangle(cornerRadius: 6).stroke(isChecked ? Color.clear : AppTheme.line, lineWidth: 1.5))
                        .frame(width: 21, height: 21)
                    if isChecked {
                        Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)).foregroundColor(.white)
                    }
                }
                Text(addon.name).font(.system(size: 13, weight: .semibold)).foregroundColor(AppTheme.ink)
                Spacer()
                Text("+\(formatPrice(addon.price))").font(AppTheme.Font.mono(11.5)).foregroundColor(AppTheme.inkSoft)
            }
            .padding(.vertical, 11)
        }
        .buttonStyle(.plain)
    }
}

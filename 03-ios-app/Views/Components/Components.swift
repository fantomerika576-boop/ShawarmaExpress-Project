import SwiftUI

/// Фірмовий знак бренду — абстрактне «полум'я», сучасніший варіант замість
/// літери в рамці. Той самий контур, що і в public/assets/logo.svg
/// (веб-прототип, адмін-панель) — узгоджено по всіх поверхнях.
struct FlameMark: Shape {
    func path(in rect: CGRect) -> Path {
        let s = rect.width / 100
        var path = Path()
        path.move(to: CGPoint(x: 50*s, y: 16*s))
        path.addCurve(to: CGPoint(x: 71*s, y: 50*s), control1: CGPoint(x: 62*s, y: 28*s), control2: CGPoint(x: 72*s, y: 38*s))
        path.addCurve(to: CGPoint(x: 49*s, y: 75*s), control1: CGPoint(x: 70*s, y: 64*s), control2: CGPoint(x: 61*s, y: 75*s))
        path.addCurve(to: CGPoint(x: 29*s, y: 50*s), control1: CGPoint(x: 37*s, y: 75*s), control2: CGPoint(x: 28*s, y: 64*s))
        path.addCurve(to: CGPoint(x: 50*s, y: 16*s), control1: CGPoint(x: 30*s, y: 38*s), control2: CGPoint(x: 40*s, y: 28*s))
        path.closeSubpath()
        return path
    }
}

/// Чип категории меню
struct CategoryChip: View {
    let title: String
    let isActive: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(.system(size: 13, weight: .bold))
                .padding(.horizontal, 15)
                .padding(.vertical, 9)
                .background(isActive ? AppTheme.ink : Color.white)
                .foregroundColor(isActive ? .white : AppTheme.inkSoft)
                .clipShape(Capsule())
                .overlay(
                    Capsule().stroke(isActive ? Color.clear : AppTheme.line, lineWidth: 1.5)
                )
        }
        .buttonStyle(.plain)
    }
}

/// Основная кнопка действия (флейм-оранжевая, с суммой справа)
struct PrimaryButton: View {
    let title: String
    let trailing: String?
    let action: () -> Void

    init(_ title: String, trailing: String? = nil, action: @escaping () -> Void) {
        self.title = title
        self.trailing = trailing
        self.action = action
    }

    var body: some View {
        Button(action: action) {
            HStack {
                Text(title).font(.system(size: 14.5, weight: .heavy))
                Spacer()
                if let trailing {
                    Text(trailing).font(.system(size: 14.5, weight: .heavy))
                }
            }
            .padding(15)
            .foregroundColor(.white)
            .background(AppTheme.flame)
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .buttonStyle(.plain)
    }
}

/// Степпер количества (+/-)
struct QuantityStepper: View {
    @Binding var quantity: Int
    var minimum: Int = 1

    var body: some View {
        HStack(spacing: 14) {
            Button {
                if quantity > minimum { quantity -= 1 }
            } label: {
                Text("−").font(.system(size: 16, weight: .bold))
                    .frame(width: 26, height: 26)
                    .background(Color.white)
                    .clipShape(RoundedRectangle(cornerRadius: 8))
            }
            Text("\(quantity)")
                .font(AppTheme.Font.mono(13))
                .frame(minWidth: 14)
            Button {
                quantity += 1
            } label: {
                Text("+").font(.system(size: 16, weight: .bold))
                    .frame(width: 26, height: 26)
                    .background(Color.white)
                    .clipShape(RoundedRectangle(cornerRadius: 8))
            }
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 6)
        .background(Color(hex: "F2ECE1"))
        .clipShape(RoundedRectangle(cornerRadius: 12))
        .foregroundColor(AppTheme.ink)
    }
}

/// Заголовок группы полей ("РОЗМІР", "ДОБАВКИ") в стиле чека — моноширинный, разрядка
struct GroupLabel: View {
    let text: String
    var body: some View {
        Text(text.uppercased())
            .font(AppTheme.Font.mono(10.5, weight: .bold))
            .tracking(1.2)
            .foregroundColor(AppTheme.inkSoft)
    }
}

/// Пустое состояние экрана (пустая корзина, нет заказов)
struct EmptyState: View {
    let emoji: String
    let title: String
    let text: String

    var body: some View {
        VStack(spacing: 14) {
            Text(emoji).font(.system(size: 44))
            Text(title).font(AppTheme.Font.display(15)).foregroundColor(AppTheme.ink)
            Text(text)
                .font(.system(size: 12.5))
                .foregroundColor(AppTheme.inkSoft)
                .multilineTextAlignment(.center)
                .lineSpacing(3)
        }
        .padding(.horizontal, 30)
        .padding(.top, 60)
    }
}

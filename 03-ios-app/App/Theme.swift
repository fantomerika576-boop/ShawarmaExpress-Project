import SwiftUI

/// Единая точка правды по цветам/шрифтам — повторяет палитру веб-прототипа
/// (оранжевый/чёрный, фирменный стиль «Shawarma Express»).
enum AppTheme {
    static let flame       = Color(hex: "E8542E")
    static let flameDark   = Color(hex: "C4411F")
    static let amber       = Color(hex: "F5A623")
    static let brown       = Color(hex: "4A2618")
    static let ink         = Color(hex: "221D19")
    static let inkSoft     = Color(hex: "6B5F56")
    static let line        = Color(hex: "E9E1D6")
    static let bgCream     = Color(hex: "FAF6EF")
    static let paper       = Color(hex: "FFFDF8")
    static let success     = Color(hex: "4C9A6A")

    enum Font {
        // Если в проект добавлены кастомные шрифты (Archivo Black и т.п.) —
        // подключить через .custom(...). Пока используем системные аналоги.
        static func display(_ size: CGFloat) -> SwiftUI.Font {
            .system(size: size, weight: .black, design: .rounded)
        }
        static func mono(_ size: CGFloat, weight: SwiftUI.Font.Weight = .semibold) -> SwiftUI.Font {
            .system(size: size, weight: weight, design: .monospaced)
        }
    }
}

extension Color {
    init(hex: String) {
        let scanner = Scanner(string: hex)
        var rgb: UInt64 = 0
        scanner.scanHexInt64(&rgb)
        let r = Double((rgb & 0xFF0000) >> 16) / 255
        let g = Double((rgb & 0x00FF00) >> 8) / 255
        let b = Double(rgb & 0x0000FF) / 255
        self.init(red: r, green: g, blue: b)
    }
}

/// Форматирование цены под украинский рынок: "129 ₴"
func formatPrice(_ amount: Int) -> String {
    let formatter = NumberFormatter()
    formatter.numberStyle = .decimal
    formatter.groupingSeparator = " "
    formatter.locale = Locale(identifier: "uk_UA")
    let number = formatter.string(from: NSNumber(value: amount)) ?? "\(amount)"
    return "\(number) ₴"
}

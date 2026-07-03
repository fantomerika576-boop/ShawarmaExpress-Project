import SwiftUI

struct MenuView: View {
    @State private var activeCategory = MenuData.categories.first!.id
    @State private var openedItem: MenuItem?

    private let columns = [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    header

                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(MenuData.categories) { category in
                                CategoryChip(title: category.name, isActive: category.id == activeCategory) {
                                    activeCategory = category.id
                                }
                            }
                        }
                        .padding(.horizontal, 20)
                    }
                    .padding(.bottom, 14)

                    LazyVGrid(columns: columns, spacing: 12) {
                        ForEach(MenuData.items(for: activeCategory)) { item in
                            ItemCard(item: item) {
                                if !item.isOutOfStock { openedItem = item }
                            }
                        }
                    }
                    .padding(.horizontal, 20)
                    .padding(.bottom, 20)
                }
            }
            .background(AppTheme.bgCream.ignoresSafeArea())
            .navigationBarHidden(true)
            .sheet(item: $openedItem) { item in
                ItemDetailSheet(item: item)
                    .presentationDetents([.large])
                    .presentationDragIndicator(.hidden)
            }
        }
    }

    private var header: some View {
        HStack {
            HStack(spacing: 9) {
                ZStack {
                    RoundedRectangle(cornerRadius: 10)
                        .fill(LinearGradient(colors: [AppTheme.flame, AppTheme.amber], startPoint: .topLeading, endPoint: .bottomTrailing))
                        .frame(width: 34, height: 34)
                    Text("Ш").foregroundColor(.white).font(AppTheme.Font.display(15))
                }
                Text("Shawarma Express").font(AppTheme.Font.display(14)).foregroundColor(AppTheme.ink)
            }
            Spacer()
            HStack(spacing: 5) {
                Image(systemName: "mappin.circle.fill").foregroundColor(AppTheme.inkSoft)
                Text("Хрещатик").font(.system(size: 11.5, weight: .bold)).foregroundColor(AppTheme.ink)
            }
        }
        .padding(.horizontal, 20)
        .padding(.top, 8)
        .padding(.bottom, 16)
    }
}

private struct ItemCard: View {
    let item: MenuItem
    let onTap: () -> Void

    var body: some View {
        Button(action: onTap) {
            VStack(alignment: .leading, spacing: 8) {
                ZStack {
                    RoundedRectangle(cornerRadius: 12)
                        .fill(Color.orange.opacity(0.12))
                        .frame(height: 88)
                    Text(item.emoji).font(.system(size: 34))
                }
                Text(item.name)
                    .font(.system(size: 13.5, weight: .bold))
                    .foregroundColor(AppTheme.ink)
                    .lineLimit(2)
                Text(item.description)
                    .font(.system(size: 11))
                    .foregroundColor(AppTheme.inkSoft)
                    .lineLimit(2)
                HStack {
                    Text("від \(formatPrice(item.startingPrice))")
                        .font(AppTheme.Font.mono(13.5))
                        .foregroundColor(AppTheme.flameDark)
                    Spacer()
                    ZStack {
                        RoundedRectangle(cornerRadius: 8).fill(AppTheme.ink).frame(width: 26, height: 26)
                        Text("+").foregroundColor(.white).font(.system(size: 16, weight: .bold))
                    }
                }
            }
            .padding(10)
            .background(Color.white)
            .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 18).stroke(AppTheme.line, lineWidth: 1))
            .overlay {
                if item.isOutOfStock {
                    RoundedRectangle(cornerRadius: 18)
                        .fill(AppTheme.bgCream.opacity(0.9))
                        .overlay(
                            Text("НЕМАЄ В НАЯВНОСТІ")
                                .font(.system(size: 10.5, weight: .heavy))
                                .foregroundColor(AppTheme.inkSoft)
                        )
                }
            }
        }
        .buttonStyle(.plain)
    }
}

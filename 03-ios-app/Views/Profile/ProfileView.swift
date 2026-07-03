import SwiftUI

struct ProfileView: View {
    @EnvironmentObject var orderVM: OrderViewModel

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    profileHeader
                    loyaltyCard

                    VStack(alignment: .leading, spacing: 10) {
                        GroupLabel(text: "Останні замовлення").padding(.horizontal, 20)
                        ForEach(orderVM.history.prefix(2)) { order in
                            HStack {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(order.date).font(.system(size: 11)).foregroundColor(AppTheme.inkSoft)
                                    Text(order.itemsSummary).font(.system(size: 12.5)).foregroundColor(AppTheme.ink)
                                }
                                Spacer()
                            }
                            .padding(14)
                            .background(Color.white)
                            .clipShape(RoundedRectangle(cornerRadius: 16))
                            .overlay(RoundedRectangle(cornerRadius: 16).stroke(AppTheme.line, lineWidth: 1))
                            .padding(.horizontal, 20)
                        }
                    }
                }
                .padding(.top, 10)
                .padding(.bottom, 20)
            }
            .background(AppTheme.bgCream.ignoresSafeArea())
            .navigationTitle("Профіль")
        }
    }

    private var profileHeader: some View {
        HStack(spacing: 14) {
            ZStack {
                RoundedRectangle(cornerRadius: 16)
                    .fill(LinearGradient(colors: [AppTheme.flame, AppTheme.amber], startPoint: .topLeading, endPoint: .bottomTrailing))
                    .frame(width: 56, height: 56)
                Text("А").foregroundColor(.white).font(AppTheme.Font.display(20))
            }
            VStack(alignment: .leading, spacing: 2) {
                Text("Аліна Петренко").font(AppTheme.Font.display(15)).foregroundColor(AppTheme.ink)
                Text("+380 67 123 45 67").font(AppTheme.Font.mono(12)).foregroundColor(AppTheme.inkSoft)
            }
            Spacer()
        }
        .padding(.horizontal, 20)
    }

    private var loyaltyCard: some View {
        HStack {
            VStack(alignment: .leading, spacing: 2) {
                Text("340").font(AppTheme.Font.display(21)).foregroundColor(.white)
                Text("БОНУСНИХ БАЛІВ").font(.system(size: 10)).tracking(1).foregroundColor(.white.opacity(0.7))
            }
            Spacer()
            Text("скоро: знижки")
                .font(.system(size: 10, weight: .bold))
                .foregroundColor(.white)
                .padding(.horizontal, 10).padding(.vertical, 5)
                .background(Color.white.opacity(0.12))
                .clipShape(Capsule())
        }
        .padding(18)
        .background(LinearGradient(colors: [AppTheme.brown, AppTheme.ink], startPoint: .leading, endPoint: .trailing))
        .clipShape(RoundedRectangle(cornerRadius: 16))
        .padding(.horizontal, 20)
    }
}

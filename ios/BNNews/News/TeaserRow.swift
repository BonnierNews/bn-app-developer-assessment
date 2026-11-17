import SwiftUI

struct TeaserRow: View {
    let teaser: Teaser
    let publishedLabel: PublishedTimeFormatter.Label

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            if let imageUrl = teaser.imageUrl {
                AsyncImage(url: imageUrl) { image in
                    image.resizable().scaledToFill()
                } placeholder: {
                    Color.secondary.opacity(0.15)
                }
                .frame(maxWidth: .infinity)
                .aspectRatio(16 / 9, contentMode: .fit)
                .clipped()
                .accessibilityHidden(true)
            }
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 8) {
                    Text(teaser.category.name.uppercased())
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(.tint)
                    if teaser.isPremium {
                        Text("premium.badge")
                            .font(.caption2.weight(.bold))
                            .padding(.horizontal, 6)
                            .padding(.vertical, 2)
                            .background(.yellow.opacity(0.3), in: .rect(cornerRadius: 4))
                    }
                }
                Text(teaser.title)
                    .font(.title3.weight(.bold))
                Text(teaser.lead)
                    .font(.subheadline)
                    .lineLimit(2)
                Text(publishedLabel.text)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            .padding(16)
        }
        .background(Color(.secondarySystemBackground), in: .rect(cornerRadius: 12))
        .clipShape(.rect(cornerRadius: 12))
    }
}

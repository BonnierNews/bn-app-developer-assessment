import SwiftUI

struct CategoryChips: View {
    let categories: [Category]
    let onSelect: (String?) -> Void

    @State private var selected: String?

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                chip(Text("category.all"), slug: nil)
                ForEach(categories, id: \.slug) { category in
                    chip(Text(category.name), slug: category.slug)
                }
            }
        }
    }

    private func chip(_ title: Text, slug: String?) -> some View {
        let isSelected = selected == slug
        return Button {
            selected = slug
            onSelect(slug)
        } label: {
            title
                .font(.subheadline.weight(.medium))
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
                .foregroundStyle(isSelected ? Color.white : Color.primary)
                .background(isSelected ? Color.accentColor : Color(.secondarySystemBackground), in: .capsule)
        }
        .buttonStyle(.plain)
    }
}

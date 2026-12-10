import SwiftUI

struct CategoryChips: View {
    let categories: [Category]
    let onSelect: (String?) -> Void

    @State private var selected: String?

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            LazyHStack(spacing: 8) {
                chip(Text("category.all"), slug: nil)
                ForEach(categories.indices, id: \.self) { index in
                    chip(Text(categories[index].name), slug: categories[index].slug)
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

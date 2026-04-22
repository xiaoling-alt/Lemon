class ProductModel {
  const ProductModel({
    required this.id,
    required this.name,
    required this.category,
    required this.coverImage,
    required this.description,
    required this.detail,
    required this.tags,
    required this.defaultSkuId,
    required this.salePrice,
    required this.price,
  });

  final int id;
  final String name;
  final String category;
  final String coverImage;
  final String description;
  final String detail;
  final List<String> tags;
  final int defaultSkuId;
  final double salePrice;
  final double price;

  factory ProductModel.fromJson(Map<String, dynamic> json) {
    final skus = (json['skus'] as List<dynamic>? ?? const <dynamic>[])
        .whereType<Map<String, dynamic>>()
        .toList();
    final tags = (json['tags'] as List<dynamic>? ?? const <dynamic>[])
        .map((e) => e.toString())
        .where((e) => e.trim().isNotEmpty)
        .toList();
    final firstSku = skus.isNotEmpty ? skus.first : const <String, dynamic>{};

    int parseInt(dynamic value) {
      if (value is num) return value.toInt();
      if (value is String) return int.tryParse(value) ?? 0;
      return 0;
    }

    double parseDouble(dynamic value) {
      if (value is num) return value.toDouble();
      if (value is String) return double.tryParse(value) ?? 0;
      return 0;
    }

    return ProductModel(
      id: parseInt(json['id']),
      name: (json['name'] as String?) ?? '',
      category: (json['category'] as String?) ?? '',
      coverImage: (json['cover_image'] as String?) ?? '',
      description: (json['description'] as String?) ?? '',
      detail: (json['detail'] as String?) ?? '',
      tags: tags,
      defaultSkuId: parseInt(firstSku['id']),
      salePrice: parseDouble(firstSku['sale_price']),
      price: parseDouble(firstSku['price']),
    );
  }
}

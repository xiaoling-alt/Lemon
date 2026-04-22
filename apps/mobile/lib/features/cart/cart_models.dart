class CartItemModel {
  CartItemModel({
    required this.id,
    required this.skuId,
    required this.quantity,
    required this.productName,
    required this.skuName,
    required this.coverImage,
    required this.unitPrice,
  });

  final int id;
  final int skuId;
  final int quantity;
  final String productName;
  final String skuName;
  final String coverImage;
  final double unitPrice;

  double get subtotal => unitPrice * quantity;

  factory CartItemModel.fromJson(Map<String, dynamic> json) {
    final sku = (json['sku'] as Map<String, dynamic>?) ?? const {};
    final product = (sku['product'] as Map<String, dynamic>?) ?? const {};
    final useListPrice = json['price_mode']?.toString() == 'list';
    double toDouble(dynamic v) {
      if (v is num) return v.toDouble();
      if (v is String) return double.tryParse(v) ?? 0;
      return 0;
    }

    int toInt(dynamic v, [int fallback = 0]) {
      if (v is num) return v.toInt();
      if (v is String) return int.tryParse(v) ?? fallback;
      return fallback;
    }

    return CartItemModel(
      id: toInt(json['id']),
      skuId: toInt(json['sku_id']),
      quantity: toInt(json['quantity'], 1),
      productName: product['name']?.toString() ?? '',
      skuName: sku['name']?.toString() ?? '',
      coverImage: product['cover_image']?.toString() ?? '',
      unitPrice: useListPrice
          ? toDouble(sku['price'])
          : toDouble(sku['sale_price']),
    );
  }
}

class OrderModel {
  OrderModel({
    required this.id,
    required this.orderNo,
    required this.status,
    required this.payAmount,
    required this.createdAt,
  });

  final int id;
  final String orderNo;
  final int status;
  final double payAmount;
  final String createdAt;

  factory OrderModel.fromJson(Map<String, dynamic> json) {
    int toInt(dynamic v, [int fallback = 0]) {
      if (v is num) return v.toInt();
      if (v is String) return int.tryParse(v) ?? fallback;
      return fallback;
    }

    double toDouble(dynamic v) {
      if (v is num) return v.toDouble();
      if (v is String) return double.tryParse(v) ?? 0;
      return 0;
    }

    return OrderModel(
      id: toInt(json['id']),
      orderNo: json['order_no']?.toString() ?? '',
      status: toInt(json['status']),
      payAmount: toDouble(json['pay_amount']),
      createdAt: json['created_at']?.toString() ?? '',
    );
  }
}

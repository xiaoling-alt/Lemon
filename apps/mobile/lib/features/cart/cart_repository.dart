import '../../core/network/api_client.dart';
import 'cart_models.dart';

class CartRepository {
  CartRepository({ApiClient? client}) : _client = client ?? ApiClient();

  final ApiClient _client;

  Future<List<CartItemModel>> fetchCart() async {
    final payload = await _client.getList('/cart');
    return payload
        .whereType<Map<String, dynamic>>()
        .map(CartItemModel.fromJson)
        .toList();
  }

  Future<void> addToCart({required int skuId, int quantity = 1}) async {
    await _client.postJson('/cart', body: {'sku_id': skuId, 'quantity': quantity});
  }

  Future<void> updateQuantity({
    required int cartId,
    required int quantity,
  }) async {
    await _client.patchJson('/cart/$cartId', body: {'quantity': quantity});
  }

  Future<void> removeItem(int cartId) async {
    await _client.delete('/cart/$cartId');
  }

  Future<OrderModel> createOrder({
    required List<int> cartItemIds,
    required int addressId,
  }) async {
    final payload = await _client.postJson(
      '/orders',
      body: {
        'cart_item_ids': cartItemIds,
        'address_id': addressId,
      },
    );
    return OrderModel.fromJson(payload);
  }

  Future<OrderModel> payOrder(int orderId) async {
    final payload = await _client.postJson('/orders/$orderId/pay', body: {});
    return OrderModel.fromJson(payload);
  }

  Future<List<OrderModel>> fetchOrders({int page = 1, int pageSize = 20}) async {
    final payload = await _client.getJson(
      '/orders',
      query: {'page': '$page', 'pageSize': '$pageSize'},
    );
    final list = (payload['list'] as List<dynamic>? ?? const []);
    return list
        .whereType<Map<String, dynamic>>()
        .map(OrderModel.fromJson)
        .toList();
  }
}

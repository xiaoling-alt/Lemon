import '../../core/network/api_client.dart';
import 'product_model.dart';

class ProductsRepository {
  ProductsRepository({ApiClient? client}) : _client = client ?? ApiClient();

  final ApiClient _client;

  Future<List<ProductModel>> fetchProducts({int page = 1, int pageSize = 12}) async {
    final payload = await _client.getJson(
      '/products',
      query: {
        'page': '$page',
        'pageSize': '$pageSize',
      },
    );
    final list = (payload['list'] as List<dynamic>? ?? const <dynamic>[])
        .whereType<Map<String, dynamic>>()
        .map(ProductModel.fromJson)
        .toList();
    return list;
  }

  Future<ProductModel> fetchProductDetail(int id) async {
    final payload = await _client.getJson('/products/$id');
    return ProductModel.fromJson(payload);
  }
}

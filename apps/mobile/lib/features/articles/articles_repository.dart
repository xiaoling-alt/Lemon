import '../../core/network/api_client.dart';
import 'article_model.dart';

class ArticlesRepository {
  ArticlesRepository({ApiClient? client}) : _client = client ?? ApiClient();

  final ApiClient _client;

  Future<List<ArticleModel>> fetchArticles({
    int page = 1,
    int pageSize = 10,
    String sort = 'latest',
    String? category,
  }) async {
    final query = <String, String>{
      'page': '$page',
      'pageSize': '$pageSize',
      'sort': sort,
    };
    if (category != null && category.isNotEmpty && category != '全部') {
      query['category'] = category;
    }
    final payload = await _client.getJson('/articles', query: query);
    final list = (payload['list'] as List<dynamic>? ?? const <dynamic>[])
        .whereType<Map<String, dynamic>>()
        .map(ArticleModel.fromJson)
        .toList();
    return list;
  }

  Future<ArticleModel> fetchArticleDetail(int id) async {
    final payload = await _client.getJson('/articles/$id');
    return ArticleModel.fromJson(payload);
  }

  Future<void> increaseViews(int id) async {
    await _client.postJson('/articles/$id/view', body: {});
  }
}

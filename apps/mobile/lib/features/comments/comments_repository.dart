import '../../core/network/api_client.dart';
import 'comment_model.dart';

class CommentsRepository {
  CommentsRepository({ApiClient? client}) : _client = client ?? ApiClient();

  final ApiClient _client;

  Future<List<CommentModel>> fetch({
    required String scope,
    required String entityId,
  }) async {
    final list = await _client.getList('/comments', query: {
      'scope': scope,
      'entity_id': entityId,
    });
    return list
        .whereType<Map<String, dynamic>>()
        .map(CommentModel.fromJson)
        .toList();
  }

  Future<void> create({
    required String scope,
    required String entityId,
    required String text,
    int? parentId,
  }) async {
    await _client.postJson('/comments', body: {
      'scope': scope,
      'entity_id': entityId,
      'text': text,
      if (parentId != null) 'parent_id': parentId,
    });
  }

  Future<void> toggleLike(int id) async {
    await _client.postJson('/comments/$id/like', body: {});
  }
}


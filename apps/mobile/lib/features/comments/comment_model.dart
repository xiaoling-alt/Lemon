class CommentModel {
  const CommentModel({
    required this.id,
    required this.scope,
    required this.entityId,
    required this.userId,
    required this.parentId,
    required this.text,
    required this.likeCount,
    required this.author,
    required this.createdAt,
    required this.replies,
    required this.liked,
  });

  final int id;
  final String scope;
  final String entityId;
  final int userId;
  final int? parentId;
  final String text;
  final int likeCount;
  final String author;
  final DateTime createdAt;
  final List<CommentModel> replies;
  final bool liked;

  factory CommentModel.fromJson(Map<String, dynamic> json) {
    return CommentModel(
      id: (json['id'] as num?)?.toInt() ?? 0,
      scope: json['scope']?.toString() ?? '',
      entityId: json['entity_id']?.toString() ?? '',
      userId: (json['user_id'] as num?)?.toInt() ?? 0,
      parentId: (json['parent_id'] as num?)?.toInt(),
      text: json['text']?.toString() ?? '',
      likeCount: (json['like_count'] as num?)?.toInt() ?? 0,
      author: json['author']?.toString() ?? '访客',
      createdAt:
          DateTime.tryParse(json['created_at']?.toString() ?? '') ?? DateTime.now(),
      replies: (json['replies'] as List<dynamic>? ?? [])
          .whereType<Map<String, dynamic>>()
          .map(CommentModel.fromJson)
          .toList(),
      liked: json['liked'] == true,
    );
  }
}


class ArticleModel {
  ArticleModel({
    required this.id,
    required this.title,
    required this.category,
    required this.coverImage,
    required this.content,
    required this.author,
    required this.tags,
    required this.viewsCount,
    required this.likesCount,
    required this.publishedAt,
  });

  final int id;
  final String title;
  final String category;
  final String coverImage;
  final String content;
  final String author;
  final List<String> tags;
  final int viewsCount;
  final int likesCount;
  final DateTime? publishedAt;

  factory ArticleModel.fromJson(Map<String, dynamic> json) {
    int toInt(dynamic value, [int fallback = 0]) {
      if (value is num) return value.toInt();
      if (value is String) return int.tryParse(value) ?? fallback;
      return fallback;
    }

    DateTime? toDateTime(dynamic value) {
      if (value is String && value.trim().isNotEmpty) {
        return DateTime.tryParse(value);
      }
      return null;
    }

    final rawTags = (json['tags'] as List<dynamic>? ?? const <dynamic>[]);
    return ArticleModel(
      id: toInt(json['id']),
      title: json['title']?.toString() ?? '',
      category: json['category']?.toString() ?? '',
      coverImage: json['cover_image']?.toString() ?? '',
      content: json['content']?.toString() ?? '',
      author: json['author']?.toString() ?? '',
      tags: rawTags.map((e) => e.toString()).toList(),
      viewsCount: toInt(json['views_count']),
      likesCount: toInt(json['likes_count']),
      publishedAt: toDateTime(json['published_at']),
    );
  }
}

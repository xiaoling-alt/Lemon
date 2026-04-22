import 'package:flutter/material.dart';

import 'article_model.dart';
import 'articles_repository.dart';

class ArticleDetailPage extends StatefulWidget {
  const ArticleDetailPage({super.key, required this.article});

  static const routeName = '/articles/detail';

  final ArticleModel article;

  @override
  State<ArticleDetailPage> createState() => _ArticleDetailPageState();
}

class _ArticleDetailPageState extends State<ArticleDetailPage> {
  final ArticlesRepository _repository = ArticlesRepository();
  late ArticleModel _article;
  bool _loading = true;
  Object? _error;

  @override
  void initState() {
    super.initState();
    _article = widget.article;
    _loadDetail();
  }

  Future<void> _loadDetail() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final detail = await _repository.fetchArticleDetail(widget.article.id);
      if (!mounted) return;
      setState(() => _article = detail);
      // 浏览详情时静默增加浏览量，失败不影响正文展示。
      _repository.increaseViews(widget.article.id).catchError((_) {});
    } catch (e) {
      if (!mounted) return;
      setState(() => _error = e);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  String _formatDate(DateTime? value) {
    if (value == null) return '-';
    final local = value.toLocal();
    return '${local.year}-${local.month.toString().padLeft(2, '0')}-${local.day.toString().padLeft(2, '0')}';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('文章详情')),
      body: Builder(
        builder: (context) {
          if (_loading) {
            return const Center(child: CircularProgressIndicator());
          }
          if (_error != null) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.error_outline, size: 36),
                    const SizedBox(height: 10),
                    const Text('文章加载失败'),
                    const SizedBox(height: 6),
                    Text(
                      _error.toString(),
                      textAlign: TextAlign.center,
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                    const SizedBox(height: 14),
                    FilledButton.icon(
                      onPressed: _loadDetail,
                      icon: const Icon(Icons.refresh),
                      label: const Text('重试'),
                    ),
                  ],
                ),
              ),
            );
          }
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(_article.title, style: Theme.of(context).textTheme.headlineSmall),
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  Chip(
                    avatar: const Icon(Icons.category_outlined, size: 16),
                    label: Text(_article.category.isEmpty ? '未分类' : _article.category),
                  ),
                  Chip(
                    avatar: const Icon(Icons.person_outline, size: 16),
                    label: Text(_article.author.isEmpty ? '匿名作者' : _article.author),
                  ),
                  Chip(
                    avatar: const Icon(Icons.visibility_outlined, size: 16),
                    label: Text('${_article.viewsCount} 浏览'),
                  ),
                  Chip(
                    avatar: const Icon(Icons.calendar_today_outlined, size: 16),
                    label: Text(_formatDate(_article.publishedAt)),
                  ),
                ],
              ),
              if (_article.coverImage.isNotEmpty) ...[
                const SizedBox(height: 14),
                ClipRRect(
                  borderRadius: BorderRadius.circular(12),
                  child: Image.network(
                    _article.coverImage,
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) => Container(
                      height: 180,
                      color: Colors.grey.shade200,
                      alignment: Alignment.center,
                      child: const Icon(Icons.broken_image_outlined),
                    ),
                  ),
                ),
              ],
              const SizedBox(height: 16),
              Text(
                _article.content.isEmpty ? '暂无正文内容' : _article.content,
                style: Theme.of(context).textTheme.bodyLarge?.copyWith(height: 1.6),
              ),
            ],
          );
        },
      ),
    );
  }
}

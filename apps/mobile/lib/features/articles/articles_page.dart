import 'package:flutter/material.dart';

import 'article_detail_page.dart';
import 'article_model.dart';
import 'articles_repository.dart';

class ArticlesPage extends StatefulWidget {
  const ArticlesPage({super.key});

  static const routeName = '/articles';

  @override
  State<ArticlesPage> createState() => _ArticlesPageState();
}

class _ArticlesPageState extends State<ArticlesPage> {
  final ArticlesRepository _repository = ArticlesRepository();
  final ScrollController _scrollController = ScrollController();

  static const int _pageSize = 10;
  final List<ArticleModel> _allArticles = [];
  String _selectedCategory = '全部';
  String _sort = 'latest';
  int _nextPage = 1;
  bool _isInitialLoading = true;
  bool _isLoadingMore = false;
  bool _hasMore = true;
  Object? _initialError;

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
    _loadInitial();
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  List<String> get _categories {
    final values = _allArticles
        .map((e) => e.category.trim())
        .where((e) => e.isNotEmpty)
        .toSet()
        .toList()
      ..sort();
    return ['全部', ...values];
  }

  List<ArticleModel> get _filteredArticles {
    if (_selectedCategory == '全部') return _allArticles;
    return _allArticles.where((e) => e.category == _selectedCategory).toList();
  }

  Future<void> _loadInitial() async {
    setState(() {
      _isInitialLoading = true;
      _initialError = null;
      _hasMore = true;
      _nextPage = 1;
      _allArticles.clear();
    });
    try {
      final firstPage = await _repository.fetchArticles(
        page: _nextPage,
        pageSize: _pageSize,
        sort: _sort,
      );
      if (!mounted) return;
      setState(() {
        _allArticles.addAll(firstPage);
        _nextPage = 2;
        _hasMore = firstPage.length >= _pageSize;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() => _initialError = error);
    } finally {
      if (mounted) setState(() => _isInitialLoading = false);
    }
  }

  Future<void> _loadMore() async {
    if (_isLoadingMore || !_hasMore || _isInitialLoading) return;
    setState(() => _isLoadingMore = true);
    try {
      final nextPageItems = await _repository.fetchArticles(
        page: _nextPage,
        pageSize: _pageSize,
        sort: _sort,
      );
      if (!mounted) return;
      setState(() {
        _allArticles.addAll(nextPageItems);
        _nextPage += 1;
        _hasMore = nextPageItems.length >= _pageSize;
      });
    } finally {
      if (mounted) setState(() => _isLoadingMore = false);
    }
  }

  Future<void> _refresh() async {
    await _loadInitial();
  }

  void _onScroll() {
    if (!_scrollController.hasClients) return;
    final position = _scrollController.position;
    if (position.pixels >= position.maxScrollExtent - 220) {
      _loadMore();
    }
  }

  String _formatDate(DateTime? value) {
    if (value == null) return '-';
    final local = value.toLocal();
    return '${local.year}-${local.month.toString().padLeft(2, '0')}-${local.day.toString().padLeft(2, '0')}';
  }

  @override
  Widget build(BuildContext context) {
    final items = _filteredArticles;
    return Scaffold(
      appBar: AppBar(title: const Text('科普文章')),
      body: Column(
        children: [
          _ArticlesToolbar(
            categories: _categories,
            selectedCategory: _selectedCategory,
            sort: _sort,
            onCategoryChanged: (value) => setState(() => _selectedCategory = value),
            onSortChanged: (value) {
              if (value == _sort) return;
              setState(() => _sort = value);
              _loadInitial();
            },
          ),
          Expanded(
            child: Builder(
              builder: (context) {
                if (_isInitialLoading) {
                  return const Center(child: CircularProgressIndicator());
                }
                if (_initialError != null) {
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
                            _initialError.toString(),
                            textAlign: TextAlign.center,
                            style: Theme.of(context).textTheme.bodySmall,
                          ),
                          const SizedBox(height: 14),
                          FilledButton.icon(
                            onPressed: _loadInitial,
                            icon: const Icon(Icons.refresh),
                            label: const Text('重试'),
                          ),
                        ],
                      ),
                    ),
                  );
                }
                if (_allArticles.isEmpty) {
                  return RefreshIndicator(
                    onRefresh: _refresh,
                    child: ListView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      children: const [
                        SizedBox(height: 180),
                        Center(child: Text('暂无文章')),
                      ],
                    ),
                  );
                }
                if (items.isEmpty) {
                  return RefreshIndicator(
                    onRefresh: _refresh,
                    child: ListView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      children: const [
                        SizedBox(height: 140),
                        Center(child: Text('当前分类下暂无文章')),
                      ],
                    ),
                  );
                }
                return RefreshIndicator(
                  onRefresh: _refresh,
                  child: ListView.builder(
                    controller: _scrollController,
                    padding: const EdgeInsets.all(12),
                    physics: const AlwaysScrollableScrollPhysics(),
                    itemCount: items.length + (_isLoadingMore ? 1 : 0),
                    itemBuilder: (context, index) {
                      if (index >= items.length) {
                        return const Padding(
                          padding: EdgeInsets.symmetric(vertical: 10),
                          child: Center(child: CircularProgressIndicator()),
                        );
                      }
                      final article = items[index];
                      return Card(
                        margin: const EdgeInsets.only(bottom: 12),
                        child: InkWell(
                          borderRadius: BorderRadius.circular(12),
                          onTap: () => Navigator.pushNamed(
                            context,
                            ArticleDetailPage.routeName,
                            arguments: article,
                          ),
                          child: Padding(
                            padding: const EdgeInsets.all(12),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  article.title,
                                  style: Theme.of(context).textTheme.titleMedium,
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  article.content.replaceAll('\n', ' ').trim(),
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                  style: Theme.of(context).textTheme.bodySmall,
                                ),
                                const SizedBox(height: 10),
                                Wrap(
                                  spacing: 8,
                                  children: [
                                    Chip(
                                      label: Text(
                                        article.category.isEmpty
                                            ? '未分类'
                                            : article.category,
                                      ),
                                      visualDensity: VisualDensity.compact,
                                    ),
                                    Chip(
                                      label: Text(_formatDate(article.publishedAt)),
                                      visualDensity: VisualDensity.compact,
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _ArticlesToolbar extends StatelessWidget {
  const _ArticlesToolbar({
    required this.categories,
    required this.selectedCategory,
    required this.sort,
    required this.onCategoryChanged,
    required this.onSortChanged,
  });

  final List<String> categories;
  final String selectedCategory;
  final String sort;
  final ValueChanged<String> onCategoryChanged;
  final ValueChanged<String> onSortChanged;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(12, 10, 12, 6),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        boxShadow: const [
          BoxShadow(
            color: Colors.black12,
            blurRadius: 6,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              ChoiceChip(
                label: const Text('最新'),
                selected: sort == 'latest',
                onSelected: (_) => onSortChanged('latest'),
                visualDensity: VisualDensity.compact,
              ),
              const SizedBox(width: 8),
              ChoiceChip(
                label: const Text('最热'),
                selected: sort == 'hot',
                onSelected: (_) => onSortChanged('hot'),
                visualDensity: VisualDensity.compact,
              ),
            ],
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 34,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: categories.length,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (context, index) {
                final category = categories[index];
                final selected = category == selectedCategory;
                return ChoiceChip(
                  label: Text(category),
                  selected: selected,
                  onSelected: (_) => onCategoryChanged(category),
                  visualDensity: VisualDensity.compact,
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

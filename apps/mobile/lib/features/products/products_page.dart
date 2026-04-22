import 'package:flutter/material.dart';

import 'product_detail_page.dart';
import 'product_model.dart';
import 'products_repository.dart';

class ProductsPage extends StatefulWidget {
  const ProductsPage({super.key});

  static const routeName = '/products';

  @override
  State<ProductsPage> createState() => _ProductsPageState();
}

class _ProductsPageState extends State<ProductsPage> {
  final ProductsRepository _repository = ProductsRepository();
  final ScrollController _scrollController = ScrollController();
  final TextEditingController _searchController = TextEditingController();

  static const int _pageSize = 12;
  final List<ProductModel> _allProducts = [];

  String _keyword = '';
  String _selectedCategory = '全部';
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
    _searchController.dispose();
    super.dispose();
  }

  List<String> get _categories {
    final values = _allProducts
        .map((e) => _safeText(e.category))
        .where((e) => e.isNotEmpty)
        .toSet()
        .toList()
      ..sort();
    return ['全部', ...values];
  }

  List<ProductModel> get _filteredProducts {
    final keyword = _keyword.trim().toLowerCase();
    return _allProducts.where((item) {
      final category = _safeText(item.category);
      final name = _safeText(item.name);
      final description = _safeText(item.description);
      final categoryOk =
          _selectedCategory == '全部' || category == _selectedCategory;
      final keywordOk = keyword.isEmpty ||
          name.toLowerCase().contains(keyword) ||
          description.toLowerCase().contains(keyword);
      return categoryOk && keywordOk;
    }).toList();
  }

  String _safeText(Object? value) {
    if (value == null) return '';
    final text = value.toString();
    if (text == 'undefined' || text == 'null') return '';
    return text.trim();
  }

  Future<void> _loadInitial() async {
    setState(() {
      _isInitialLoading = true;
      _initialError = null;
      _hasMore = true;
      _nextPage = 1;
      _allProducts.clear();
    });
    try {
      final firstPage = await _repository.fetchProducts(
        page: _nextPage,
        pageSize: _pageSize,
      );
      if (!mounted) return;
      setState(() {
        _allProducts.addAll(firstPage);
        _nextPage = 2;
        _hasMore = firstPage.length >= _pageSize;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() => _initialError = error);
    } finally {
      if (mounted) {
        setState(() => _isInitialLoading = false);
      }
    }
  }

  Future<void> _loadMore() async {
    if (_isLoadingMore || !_hasMore || _isInitialLoading) {
      return;
    }
    setState(() => _isLoadingMore = true);
    try {
      final nextPageItems = await _repository.fetchProducts(
        page: _nextPage,
        pageSize: _pageSize,
      );
      if (!mounted) return;
      setState(() {
        _allProducts.addAll(nextPageItems);
        _nextPage += 1;
        _hasMore = nextPageItems.length >= _pageSize;
      });
    } finally {
      if (mounted) {
        setState(() => _isLoadingMore = false);
      }
    }
  }

  void _onScroll() {
    if (!_scrollController.hasClients) return;
    final position = _scrollController.position;
    final shouldLoadMore = position.pixels >= position.maxScrollExtent - 220;
    if (shouldLoadMore) {
      _loadMore();
    }
  }

  Future<void> _refresh() async {
    await _loadInitial();
  }

  void _retry() {
    _loadInitial();
  }

  @override
  Widget build(BuildContext context) {
    final items = _filteredProducts;
    return Scaffold(
      appBar: AppBar(title: const Text('商品列表')),
      body: Column(
        children: [
          _ProductsToolbar(
            controller: _searchController,
            categories: _categories,
            selectedCategory: _selectedCategory,
            onKeywordChanged: (value) => setState(() => _keyword = value),
            onCategoryChanged: (value) => setState(() => _selectedCategory = value),
          ),
          Expanded(
            child: Builder(
              builder: (context) {
                if (_isInitialLoading) {
                  return const _ProductsLoadingView();
                }
                if (_initialError != null) {
                  return _ProductsErrorView(
                    error: _initialError.toString(),
                    onRetry: _retry,
                  );
                }
                if (_allProducts.isEmpty) {
                  return RefreshIndicator(
                    onRefresh: _refresh,
                    child: ListView(
                      physics: const AlwaysScrollableScrollPhysics(),
                      children: const [
                        SizedBox(height: 180),
                        Center(child: Text('暂无商品')),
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
                        Center(child: Text('没有匹配的商品，试试其他关键词')),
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
                      final product = items[index];
                      return _ProductCard(
                        product: product,
                        onTap: () => Navigator.pushNamed(
                          context,
                          ProductDetailPage.routeName,
                          arguments: product,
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

class _ProductsToolbar extends StatelessWidget {
  const _ProductsToolbar({
    required this.controller,
    required this.categories,
    required this.selectedCategory,
    required this.onKeywordChanged,
    required this.onCategoryChanged,
  });

  final TextEditingController controller;
  final List<String> categories;
  final String selectedCategory;
  final ValueChanged<String> onKeywordChanged;
  final ValueChanged<String> onCategoryChanged;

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
        children: [
          TextField(
            controller: controller,
            onChanged: onKeywordChanged,
            textInputAction: TextInputAction.search,
            decoration: InputDecoration(
              hintText: '搜索商品名称或描述',
              prefixIcon: const Icon(Icons.search),
              isDense: true,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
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

class _ProductCard extends StatelessWidget {
  const _ProductCard({
    required this.product,
    required this.onTap,
  });

  final ProductModel product;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final titleStyle = Theme.of(context).textTheme.titleMedium;
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      elevation: 0.8,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Hero(
                tag: 'product-cover-${product.id}',
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(10),
                  child: _ProductImage(url: product.coverImage),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      product.name,
                      style: titleStyle,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 6,
                      children: [
                        Chip(
                          label: Text(
                            product.category.isEmpty ? '未分类' : product.category,
                          ),
                          visualDensity: VisualDensity.compact,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right),
            ],
          ),
        ),
      ),
    );
  }
}

class _ProductImage extends StatelessWidget {
  const _ProductImage({required this.url});

  final String url;

  @override
  Widget build(BuildContext context) {
    const width = 90.0;
    const height = 90.0;
    if (url.isEmpty) {
      return Container(
        width: width,
        height: height,
        color: Colors.grey.shade200,
        alignment: Alignment.center,
        child: const Icon(Icons.image_not_supported_outlined),
      );
    }
    return Image.network(
      url,
      width: width,
      height: height,
      fit: BoxFit.cover,
      errorBuilder: (context, error, stackTrace) => Container(
        width: width,
        height: height,
        color: Colors.grey.shade200,
        alignment: Alignment.center,
        child: const Icon(Icons.broken_image_outlined),
      ),
      loadingBuilder: (context, child, progress) {
        if (progress == null) return child;
        return Container(
          width: width,
          height: height,
          color: Colors.grey.shade100,
          alignment: Alignment.center,
          child: const SizedBox(
            width: 18,
            height: 18,
            child: CircularProgressIndicator(strokeWidth: 2),
          ),
        );
      },
    );
  }
}

class _ProductsLoadingView extends StatelessWidget {
  const _ProductsLoadingView();

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      padding: const EdgeInsets.all(12),
      itemCount: 6,
      itemBuilder: (_, __) => Card(
        margin: const EdgeInsets.only(bottom: 12),
        child: SizedBox(
          height: 114,
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Row(
              children: [
                Container(width: 90, height: 90, color: Colors.black12),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(height: 14, width: 140, color: Colors.black12),
                      const SizedBox(height: 10),
                      Container(height: 14, width: 100, color: Colors.black12),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _ProductsErrorView extends StatelessWidget {
  const _ProductsErrorView({
    required this.error,
    required this.onRetry,
  });

  final String error;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.error_outline, size: 36),
            const SizedBox(height: 10),
            Text(
              '商品加载失败',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 6),
            Text(
              error,
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.bodySmall,
            ),
            const SizedBox(height: 16),
            FilledButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh),
              label: const Text('重试'),
            ),
          ],
        ),
      ),
    );
  }
}

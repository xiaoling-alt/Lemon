import 'dart:async';

import 'package:flutter/material.dart';

import '../../core/realtime/realtime_client.dart';
import '../auth/auth_session.dart';
import '../auth/login_page.dart';
import '../cart/cart_page.dart';
import '../cart/cart_repository.dart';
import '../comments/comment_model.dart';
import '../comments/comments_repository.dart';
import 'product_model.dart';
import 'products_repository.dart';

class ProductDetailPage extends StatefulWidget {
  const ProductDetailPage({super.key, required this.product});

  static const routeName = '/products/detail';

  final ProductModel product;

  @override
  State<ProductDetailPage> createState() => _ProductDetailPageState();
}

class _ProductDetailPageState extends State<ProductDetailPage> {
  final _cartRepo = CartRepository();
  final _productsRepo = ProductsRepository();
  final _commentsRepo = CommentsRepository();
  final _commentCtrl = TextEditingController();
  StreamSubscription<RealtimeEvent>? _rtSub;
  late ProductModel _product;
  bool _loadingDetail = true;
  Object? _detailError;
  bool _adding = false;
  bool _loadingComments = true;
  String? _commentsError;
  bool _postingComment = false;
  List<CommentModel> _comments = const [];

  @override
  void initState() {
    super.initState();
    _product = widget.product;
    _loadDetail();
    _loadComments();
    _rtSub = RealtimeClient.instance.events.listen((e) {
      if (e.type != 'comments.updated') return;
      final payload = e.payload ?? const <String, dynamic>{};
      if (payload['scope']?.toString() != 'product') return;
      if (payload['entity_id']?.toString() != widget.product.id.toString()) return;
      _loadComments(silent: true);
    });
  }

  @override
  void dispose() {
    _rtSub?.cancel();
    _commentCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadDetail() async {
    setState(() {
      _loadingDetail = true;
      _detailError = null;
    });
    try {
      final detail = await _productsRepo.fetchProductDetail(widget.product.id);
      if (!mounted) return;
      setState(() => _product = detail);
    } catch (e) {
      if (!mounted) return;
      setState(() => _detailError = e);
    } finally {
      if (mounted) setState(() => _loadingDetail = false);
    }
  }

  Future<void> _loadComments({bool silent = false}) async {
    if (!silent) {
      setState(() {
        _loadingComments = true;
        _commentsError = null;
      });
    }
    try {
      final rows = await _commentsRepo.fetch(
        scope: 'product',
        entityId: widget.product.id.toString(),
      );
      if (!mounted) return;
      setState(() => _comments = rows);
    } catch (e) {
      if (!mounted) return;
      setState(() => _commentsError = e.toString());
    } finally {
      if (mounted && !silent) {
        setState(() => _loadingComments = false);
      }
    }
  }

  Future<bool> _ensureLogin() async {
    if (AuthSession.instance.isLoggedIn) return true;
    await Navigator.pushNamed(context, LoginPage.routeName);
    return AuthSession.instance.isLoggedIn;
  }

  Future<void> _postRootComment() async {
    final text = _commentCtrl.text.trim();
    if (text.isEmpty) return;
    if (!await _ensureLogin()) return;
    setState(() => _postingComment = true);
    try {
      await _commentsRepo.create(
        scope: 'product',
        entityId: widget.product.id.toString(),
        text: text,
      );
      _commentCtrl.clear();
      await _loadComments();
    } catch (e) {
      _toast(e.toString());
    } finally {
      if (mounted) setState(() => _postingComment = false);
    }
  }

  Future<void> _replyTo(CommentModel parent) async {
    if (!await _ensureLogin()) return;
    if (!mounted) return;
    final input = TextEditingController();
    final text = await showDialog<String>(
      context: context,
      builder: (_) => AlertDialog(
        title: Text('回复 ${parent.author}'),
        content: TextField(
          controller: input,
          maxLines: 4,
          minLines: 2,
          decoration: const InputDecoration(hintText: '输入回复内容'),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('取消')),
          FilledButton(
            onPressed: () => Navigator.pop(context, input.text.trim()),
            child: const Text('发送'),
          ),
        ],
      ),
    );
    input.dispose();
    if (text == null || text.isEmpty) return;
    try {
      await _commentsRepo.create(
        scope: 'product',
        entityId: widget.product.id.toString(),
        text: text,
        parentId: parent.id,
      );
      await _loadComments();
    } catch (e) {
      _toast(e.toString());
    }
  }

  Future<void> _toggleLike(CommentModel comment) async {
    if (!await _ensureLogin()) return;
    try {
      await _commentsRepo.toggleLike(comment.id);
      await _loadComments(silent: true);
    } catch (e) {
      _toast(e.toString());
    }
  }

  int _countAll(List<CommentModel> list) {
    var total = 0;
    for (final c in list) {
      total += 1 + _countAll(c.replies);
    }
    return total;
  }

  Future<void> _addToCart() async {
    if (!AuthSession.instance.isLoggedIn) {
      await Navigator.pushNamed(context, LoginPage.routeName);
      if (!AuthSession.instance.isLoggedIn) return;
    }
    if (_product.defaultSkuId <= 0) {
      _toast('该商品暂无可加购规格');
      return;
    }
    setState(() => _adding = true);
    try {
      await _cartRepo.addToCart(skuId: _product.defaultSkuId, quantity: 1);
      if (!mounted) return;
      final toCart = await showDialog<bool>(
            context: context,
            builder: (_) => AlertDialog(
              title: const Text('已加入购物车'),
              content: const Text('是否前往购物车进行下单？'),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(context, false),
                  child: const Text('继续浏览'),
                ),
                FilledButton(
                  onPressed: () => Navigator.pop(context, true),
                  child: const Text('去购物车'),
                ),
              ],
            ),
          ) ??
          false;
      if (toCart && mounted) {
        Navigator.pushNamed(context, CartPage.routeName);
      }
    } catch (e) {
      _toast(e.toString());
    } finally {
      if (mounted) setState(() => _adding = false);
    }
  }

  void _toast(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  @override
  Widget build(BuildContext context) {
    final product = _product;
    return Scaffold(
      appBar: AppBar(title: const Text('商品详情')),
      body: _loadingDetail
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              children: [
                Hero(
                  tag: 'product-cover-${widget.product.id}',
                  child: _DetailImage(url: product.coverImage),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
                  child: Text(
                    product.name,
                    style: Theme.of(context).textTheme.headlineSmall,
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      Chip(
                        label: Text(product.category.isEmpty ? '未分类' : product.category),
                      ),
                      if (product.salePrice > 0)
                        Chip(
                          avatar: const Icon(Icons.sell_outlined, size: 16),
                          label: Text('¥${product.salePrice.toStringAsFixed(2)}'),
                        ),
                      ...product.tags.take(4).map((tag) => Chip(
                            label: Text(tag),
                            visualDensity: VisualDensity.compact,
                          )),
                    ],
                  ),
                ),
                const SizedBox(height: 8),
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Text(
                    product.description.isEmpty ? '暂无简介' : product.description,
                    style: Theme.of(context).textTheme.bodyLarge,
                  ),
                ),
                if (product.detail.trim().isNotEmpty) ...[
                  const Divider(height: 1),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
                    child: Text(
                      '图文详情',
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w700,
                          ),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                    child: Text(
                      product.detail,
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(height: 1.7),
                    ),
                  ),
                ],
                if (_detailError != null)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
                    child: Text(
                      '详情刷新失败：${_detailError.toString()}',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: Theme.of(context).colorScheme.error,
                          ),
                    ),
                  ),
                const Divider(height: 1),
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 14, 16, 6),
                  child: Row(
                    children: [
                      Text(
                        '评论 (${_countAll(_comments)})',
                        style: Theme.of(context).textTheme.titleMedium?.copyWith(
                              fontWeight: FontWeight.w700,
                            ),
                      ),
                      const Spacer(),
                      IconButton(
                        onPressed: _loadComments,
                        icon: const Icon(Icons.refresh),
                        tooltip: '刷新评论',
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
                  child: Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _commentCtrl,
                          minLines: 1,
                          maxLines: 3,
                          decoration: const InputDecoration(
                            hintText: '说点什么吧...',
                            border: OutlineInputBorder(),
                            isDense: true,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      FilledButton(
                        onPressed: _postingComment ? null : _postRootComment,
                        child: Text(_postingComment ? '发布中' : '发布'),
                      ),
                    ],
                  ),
                ),
                if (_loadingComments)
                  const Padding(
                    padding: EdgeInsets.all(16),
                    child: Center(child: CircularProgressIndicator()),
                  )
                else if (_commentsError != null)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
                    child: Text(
                      '评论加载失败：$_commentsError',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: Theme.of(context).colorScheme.error,
                          ),
                    ),
                  )
                else if (_comments.isEmpty)
                  const Padding(
                    padding: EdgeInsets.fromLTRB(16, 0, 16, 12),
                    child: Text('还没有评论，来抢沙发吧~'),
                  )
                else
                  Padding(
                    padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
                    child: Column(
                      children: _comments
                          .map(
                            (c) => _CommentTile(
                              comment: c,
                              onReply: _replyTo,
                              onLike: _toggleLike,
                            ),
                          )
                          .toList(),
                    ),
                  ),
                const SizedBox(height: 80),
              ],
            ),
      bottomNavigationBar: SafeArea(
        minimum: const EdgeInsets.fromLTRB(16, 8, 16, 16),
        child: FilledButton.icon(
          onPressed: _adding ? null : _addToCart,
          icon: const Icon(Icons.shopping_cart_outlined),
          label: Text(_adding ? '加入中...' : '加入购物车'),
        ),
      ),
    );
  }
}

class _CommentTile extends StatelessWidget {
  const _CommentTile({
    required this.comment,
    required this.onReply,
    required this.onLike,
    this.depth = 0,
  });

  final CommentModel comment;
  final int depth;
  final Future<void> Function(CommentModel comment) onReply;
  final Future<void> Function(CommentModel comment) onLike;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      margin: EdgeInsets.fromLTRB(8 + depth * 10, 4, 8, 4),
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        border: Border.all(color: Colors.black12),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  comment.author,
                  style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w600),
                ),
              ),
              Text(
                '${comment.createdAt.month.toString().padLeft(2, '0')}-${comment.createdAt.day.toString().padLeft(2, '0')} ${comment.createdAt.hour.toString().padLeft(2, '0')}:${comment.createdAt.minute.toString().padLeft(2, '0')}',
                style: theme.textTheme.bodySmall,
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(comment.text),
          const SizedBox(height: 6),
          Row(
            children: [
              TextButton.icon(
                onPressed: () => onLike(comment),
                icon: const Icon(Icons.favorite_border, size: 16),
                label: Text('${comment.likeCount}'),
              ),
              TextButton(
                onPressed: () => onReply(comment),
                child: const Text('回复'),
              ),
            ],
          ),
          if (comment.replies.isNotEmpty)
            ...comment.replies.map(
              (r) => _CommentTile(
                comment: r,
                depth: depth + 1,
                onReply: onReply,
                onLike: onLike,
              ),
            ),
        ],
      ),
    );
  }
}

class _DetailImage extends StatelessWidget {
  const _DetailImage({required this.url});

  final String url;

  @override
  Widget build(BuildContext context) {
    const height = 240.0;
    if (url.isEmpty) {
      return Container(
        height: height,
        color: Colors.grey.shade200,
        alignment: Alignment.center,
        child: const Icon(Icons.image_not_supported_outlined, size: 48),
      );
    }
    return Image.network(
      url,
      height: height,
      width: double.infinity,
      fit: BoxFit.cover,
      errorBuilder: (_, __, ___) => Container(
        height: height,
        color: Colors.grey.shade200,
        alignment: Alignment.center,
        child: const Icon(Icons.broken_image_outlined, size: 48),
      ),
      loadingBuilder: (context, child, progress) {
        if (progress == null) {
          return child;
        }
        return Container(
          height: height,
          color: Colors.grey.shade100,
          alignment: Alignment.center,
          child: const SizedBox(
            width: 24,
            height: 24,
            child: CircularProgressIndicator(strokeWidth: 2.5),
          ),
        );
      },
    );
  }
}

import 'package:flutter/material.dart';
import 'dart:async';

import '../auth/auth_session.dart';
import '../profile/address_edit_page.dart';
import '../profile/address_model.dart';
import '../profile/addresses_page.dart';
import '../profile/addresses_repository.dart';
import '../../core/realtime/realtime_client.dart';
import 'cart_models.dart';
import 'cart_repository.dart';

class CartPage extends StatefulWidget {
  const CartPage({super.key});

  static const routeName = '/cart';

  @override
  State<CartPage> createState() => _CartPageState();
}

class _CartPageState extends State<CartPage> with SingleTickerProviderStateMixin {
  final _repo = CartRepository();
  final _addrRepo = AddressesRepository();
  late final TabController _tabController;
  StreamSubscription<RealtimeEvent>? _rtSub;

  bool _loading = true;
  bool _creatingOrder = false;
  bool _loadingOrders = false;
  List<CartItemModel> _items = [];
  List<OrderModel> _orders = [];
  final Set<int> _selectedIds = {};

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final args = ModalRoute.of(context)?.settings.arguments;
      final initialTab = args is Map ? args['initialTab'] : null;
      if (initialTab is int && initialTab >= 0 && initialTab <= 1) {
        _tabController.animateTo(initialTab);
      }
    });
    _refreshAll();

    _rtSub = RealtimeClient.instance.events.listen((evt) {
      if (!mounted) return;
      if (evt.type == 'cart.updated') {
        _loadCart();
      } else if (evt.type == 'orders.updated') {
        _loadOrders();
      }
    });
  }

  @override
  void dispose() {
    _rtSub?.cancel();
    _tabController.dispose();
    super.dispose();
  }

  double get _selectedTotal => _items
      .where((e) => _selectedIds.contains(e.id))
      .fold(0, (sum, e) => sum + e.subtotal);

  Future<void> _refreshAll() async {
    await Future.wait([_loadCart(), _loadOrders()]);
  }

  Future<void> _loadCart() async {
    setState(() => _loading = true);
    try {
      final items = await _repo.fetchCart();
      if (!mounted) return;
      setState(() {
        _items = items;
        _selectedIds
          ..clear()
          ..addAll(items.map((e) => e.id));
      });
    } catch (e) {
      _toast(e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _loadOrders() async {
    setState(() => _loadingOrders = true);
    try {
      final orders = await _repo.fetchOrders();
      if (!mounted) return;
      setState(() => _orders = orders);
    } catch (e) {
      _toast(e.toString());
    } finally {
      if (mounted) setState(() => _loadingOrders = false);
    }
  }

  Future<void> _changeQty(CartItemModel item, int delta) async {
    final next = item.quantity + delta;
    if (next < 1) return;
    try {
      await _repo.updateQuantity(cartId: item.id, quantity: next);
      await _loadCart();
    } catch (e) {
      _toast(e.toString());
    }
  }

  Future<void> _remove(CartItemModel item) async {
    try {
      await _repo.removeItem(item.id);
      await _loadCart();
    } catch (e) {
      _toast(e.toString());
    }
  }

  Future<void> _checkout() async {
    final ids = _selectedIds.toList();
    if (ids.isEmpty) {
      _toast('请先选择商品');
      return;
    }
    final addressId = await _pickAddressId();
    if (addressId == null) return;
    setState(() => _creatingOrder = true);
    try {
      final order = await _repo.createOrder(cartItemIds: ids, addressId: addressId);
      if (!mounted) return;
      final payNow = await showDialog<bool>(
            context: context,
            builder: (_) => AlertDialog(
              title: const Text('下单成功'),
              content: Text('订单号：${order.orderNo}\n是否立即模拟支付？'),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(context, false),
                  child: const Text('稍后支付'),
                ),
                FilledButton(
                  onPressed: () => Navigator.pop(context, true),
                  child: const Text('立即支付'),
                ),
              ],
            ),
          ) ??
          false;
      if (payNow) {
        await _repo.payOrder(order.id);
      }
      await _refreshAll();
      _tabController.animateTo(1);
    } catch (e) {
      _toast(e.toString());
    } finally {
      if (mounted) setState(() => _creatingOrder = false);
    }
  }

  Future<int?> _pickAddressId() async {
    final navigator = Navigator.of(context);
    List<AddressModel> addresses;
    try {
      addresses = await _addrRepo.fetchAddresses();
    } catch (e) {
      _toast(e.toString());
      return null;
    }

    if (!mounted) return null;

    if (addresses.isEmpty) {
      final goAdd = await showDialog<bool>(
            context: context,
            builder: (_) => AlertDialog(
              title: const Text('请选择收货地址'),
              content: const Text('你还没有收货地址，先新增一个再下单吧。'),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(context, false),
                  child: const Text('取消'),
                ),
                FilledButton(
                  onPressed: () => Navigator.pop(context, true),
                  child: const Text('去新增'),
                ),
              ],
            ),
          ) ??
          false;
      if (!goAdd) return null;
      final changed = await navigator.pushNamed(
        AddressEditPage.routeName,
        arguments: const AddressEditArgs(),
      );
      if (changed == true && mounted) {
        return _pickAddressId();
      }
      return null;
    }

    final initial = addresses.firstWhere(
      (e) => e.isDefault,
      orElse: () => addresses.first,
    );

    final picked = await showModalBottomSheet<AddressModel>(
      context: context,
      showDragHandle: true,
      builder: (context) {
        AddressModel selected = initial;
        return StatefulBuilder(
          builder: (context, setState) {
            return SafeArea(
              minimum: const EdgeInsets.fromLTRB(12, 10, 12, 12),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Row(
                    children: [
                      Text(
                        '选择收货地址',
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                      const Spacer(),
                      TextButton(
                        onPressed: () => Navigator.pushNamed(
                          context,
                          AddressesPage.routeName,
                        ),
                        child: const Text('管理'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Flexible(
                    child: ListView.builder(
                      shrinkWrap: true,
                      itemCount: addresses.length,
                      itemBuilder: (context, index) {
                        final a = addresses[index];
                        final isSelected = a.id == selected.id;
                        return ListTile(
                          leading: Icon(
                            isSelected
                                ? Icons.radio_button_checked
                                : Icons.radio_button_off,
                            color: isSelected
                                ? Theme.of(context).colorScheme.primary
                                : null,
                          ),
                          title: Text('${a.receiver}  ${a.phone}'),
                          subtitle: Text(a.fullAddress),
                          trailing: a.isDefault
                              ? const Chip(
                                  label: Text('默认'),
                                  visualDensity: VisualDensity.compact,
                                )
                              : null,
                          onTap: () => setState(() => selected = a),
                        );
                      },
                    ),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      Expanded(
                        child: FilledButton.icon(
                          onPressed: () => Navigator.pop(context, selected),
                          icon: const Icon(Icons.check),
                          label: const Text('使用该地址下单'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            );
          },
        );
      },
    );

    return picked?.id;
  }

  void _toast(String message) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
  }

  String _statusText(int status) {
    switch (status) {
      case 1:
        return '待支付';
      case 2:
        return '已支付';
      case 3:
        return '已发货';
      case 5:
        return '已取消';
      default:
        return '状态$status';
    }
  }

  @override
  Widget build(BuildContext context) {
    final nickname = AuthSession.instance.nickname;
    return Scaffold(
      appBar: AppBar(
        title: Text(nickname.isEmpty ? '购物车与订单' : '$nickname 的购物车'),
        actions: [
          IconButton(
            tooltip: '退出登录',
            onPressed: () async {
              await AuthSession.instance.clear();
              if (!context.mounted) return;
              Navigator.of(context).pop();
            },
            icon: const Icon(Icons.logout),
          ),
        ],
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: '购物车'),
            Tab(text: '我的订单'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildCartTab(),
          _buildOrderTab(),
        ],
      ),
    );
  }

  Widget _buildCartTab() {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (_items.isEmpty) {
      return RefreshIndicator(
        onRefresh: _refreshAll,
        child: ListView(
          children: const [
            SizedBox(height: 200),
            Center(child: Text('购物车为空，先去商品页加购吧')),
          ],
        ),
      );
    }
    return Column(
      children: [
        Expanded(
          child: RefreshIndicator(
            onRefresh: _refreshAll,
            child: ListView.builder(
              itemCount: _items.length,
              itemBuilder: (context, index) {
                final item = _items[index];
                final checked = _selectedIds.contains(item.id);
                return Card(
                  margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                    side: const BorderSide(color: Colors.black12),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(10),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Checkbox(
                          value: checked,
                          onChanged: (value) {
                            setState(() {
                              if (value == true) {
                                _selectedIds.add(item.id);
                              } else {
                                _selectedIds.remove(item.id);
                              }
                            });
                          },
                        ),
                        item.coverImage.isEmpty
                            ? const SizedBox(
                                width: 52,
                                height: 52,
                                child: Icon(Icons.image_not_supported_outlined),
                              )
                            : ClipRRect(
                                borderRadius: BorderRadius.circular(8),
                                child: Image.network(
                                  item.coverImage,
                                  width: 52,
                                  height: 52,
                                  fit: BoxFit.cover,
                                  errorBuilder: (_, __, ___) =>
                                      const Icon(Icons.broken_image_outlined),
                                ),
                              ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(item.productName),
                              const SizedBox(height: 4),
                              Text(
                                '规格：${item.skuName}  单价：¥${item.unitPrice.toStringAsFixed(2)}',
                                style: Theme.of(context).textTheme.bodySmall,
                              ),
                              const SizedBox(height: 8),
                              Row(
                                children: [
                                  IconButton(
                                    onPressed: () => _changeQty(item, -1),
                                    icon: const Icon(Icons.remove_circle_outline),
                                  ),
                                  Text('${item.quantity}'),
                                  IconButton(
                                    onPressed: () => _changeQty(item, 1),
                                    icon: const Icon(Icons.add_circle_outline),
                                  ),
                                  const Spacer(),
                                  IconButton(
                                    onPressed: () => _remove(item),
                                    icon: const Icon(Icons.delete_outline),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ),
        SafeArea(
          minimum: const EdgeInsets.fromLTRB(12, 8, 12, 12),
          child: Row(
            children: [
              Expanded(
                child: Text(
                  '合计：¥${_selectedTotal.toStringAsFixed(2)}',
                  style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                ),
              ),
              FilledButton.icon(
                onPressed: _creatingOrder ? null : _checkout,
                icon: const Icon(Icons.receipt_long_outlined),
                label: Text(_creatingOrder ? '下单中...' : '去下单'),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildOrderTab() {
    if (_loadingOrders) {
      return const Center(child: CircularProgressIndicator());
    }
    if (_orders.isEmpty) {
      return RefreshIndicator(
        onRefresh: _loadOrders,
        child: ListView(
          children: const [
            SizedBox(height: 200),
            Center(child: Text('暂无订单')),
          ],
        ),
      );
    }
    return RefreshIndicator(
      onRefresh: _loadOrders,
      child: ListView.separated(
        itemCount: _orders.length,
        separatorBuilder: (_, __) => const Divider(height: 1),
        itemBuilder: (context, index) {
          final o = _orders[index];
          return ListTile(
            title: Text('订单 ${o.orderNo}'),
            subtitle: Text('状态：${_statusText(o.status)}\n创建时间：${o.createdAt}'),
            isThreeLine: true,
            trailing: Text('¥${o.payAmount.toStringAsFixed(2)}'),
          );
        },
      ),
    );
  }
}

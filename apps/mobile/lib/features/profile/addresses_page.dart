import 'package:flutter/material.dart';

import '../../core/network/api_client.dart';
import '../../core/realtime/realtime_client.dart';
import '../auth/login_page.dart';
import 'address_edit_page.dart';
import 'address_model.dart';
import 'addresses_repository.dart';
import 'dart:async';

class AddressesPage extends StatefulWidget {
  const AddressesPage({super.key});

  static const routeName = '/profile/addresses';

  @override
  State<AddressesPage> createState() => _AddressesPageState();
}

class _AddressesPageState extends State<AddressesPage> {
  final _repo = AddressesRepository();
  StreamSubscription<RealtimeEvent>? _rtSub;

  bool _loading = true;
  Object? _error;
  List<AddressModel> _items = [];

  @override
  void initState() {
    super.initState();
    _load();
    _rtSub = RealtimeClient.instance.events.listen((evt) {
      if (!mounted) return;
      if (evt.type == 'addresses.updated') {
        _load();
      }
    });
  }

  @override
  void dispose() {
    _rtSub?.cancel();
    super.dispose();
  }

  void _toast(String message) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final list = await _repo.fetchAddresses();
      if (!mounted) return;
      setState(() => _items = list);
    } catch (e) {
      if (!mounted) return;
      setState(() => _error = e);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _create() async {
    final changed = await Navigator.pushNamed(
      context,
      AddressEditPage.routeName,
      arguments: const AddressEditArgs(),
    );
    if (changed == true && mounted) {
      _load();
    }
  }

  Future<void> _edit(AddressModel item) async {
    final changed = await Navigator.pushNamed(
      context,
      AddressEditPage.routeName,
      arguments: AddressEditArgs(address: item),
    );
    if (changed == true && mounted) {
      _load();
    }
  }

  Future<void> _delete(AddressModel item) async {
    final ok = await showDialog<bool>(
          context: context,
          builder: (_) => AlertDialog(
            title: const Text('删除地址'),
            content: Text('确定删除「${item.receiver}」的收货地址吗？'),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context, false),
                child: const Text('取消'),
              ),
              FilledButton(
                onPressed: () => Navigator.pop(context, true),
                child: const Text('删除'),
              ),
            ],
          ),
        ) ??
        false;
    if (!ok) return;

    try {
      await _repo.deleteAddress(item.id);
      if (!mounted) return;
      _toast('已删除');
      _load();
    } catch (e) {
      if (!mounted) return;
      _toast(e.toString());
    }
  }

  Future<void> _setDefault(AddressModel item) async {
    if (item.isDefault) return;
    try {
      await _repo.setDefault(item.id);
      if (!mounted) return;
      _toast('已设为默认地址');
      _load();
    } catch (e) {
      if (!mounted) return;
      if (e is ApiException && e.statusCode == 401) {
        await Navigator.pushNamed(context, LoginPage.routeName);
        _toast('请先登录');
        return;
      }
      _toast(e.toString());
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('收货地址'),
        actions: [
          IconButton(
            tooltip: '新增地址',
            onPressed: _create,
            icon: const Icon(Icons.add),
          ),
        ],
      ),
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
                    const Text('地址加载失败'),
                    const SizedBox(height: 6),
                    Text(
                      _error.toString(),
                      textAlign: TextAlign.center,
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                    const SizedBox(height: 14),
                    FilledButton.icon(
                      onPressed: _load,
                      icon: const Icon(Icons.refresh),
                      label: const Text('重试'),
                    ),
                  ],
                ),
              ),
            );
          }
          if (_items.isEmpty) {
            return RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                children: [
                  const SizedBox(height: 180),
                  Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.location_on_outlined, size: 44),
                        const SizedBox(height: 10),
                        Text(
                          '还没有收货地址',
                          style: Theme.of(context).textTheme.titleMedium,
                        ),
                        const SizedBox(height: 10),
                        FilledButton.icon(
                          onPressed: _create,
                          icon: const Icon(Icons.add),
                          label: const Text('新增地址'),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            );
          }

          return RefreshIndicator(
            onRefresh: _load,
            child: ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _items.length,
              itemBuilder: (context, index) {
                final a = _items[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(12),
                    onTap: () => _setDefault(a),
                    child: Padding(
                      padding: const EdgeInsets.all(12),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(
                            a.isDefault
                                ? Icons.radio_button_checked
                                : Icons.radio_button_off,
                            color: a.isDefault
                                ? Theme.of(context).colorScheme.primary
                                : null,
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        '${a.receiver}  ${a.phone}',
                                        style: Theme.of(context)
                                            .textTheme
                                            .titleSmall
                                            ?.copyWith(fontWeight: FontWeight.w700),
                                      ),
                                    ),
                                    if (a.isDefault)
                                      const Padding(
                                        padding: EdgeInsets.only(left: 6),
                                        child: Chip(
                                          label: Text('默认'),
                                          visualDensity: VisualDensity.compact,
                                        ),
                                      ),
                                  ],
                                ),
                                const SizedBox(height: 6),
                                Text(a.fullAddress),
                                const SizedBox(height: 10),
                                Row(
                                  children: [
                                    TextButton.icon(
                                      onPressed: () => _edit(a),
                                      icon: const Icon(Icons.edit_outlined),
                                      label: const Text('编辑'),
                                    ),
                                    const SizedBox(width: 8),
                                    TextButton.icon(
                                      onPressed: () => _delete(a),
                                      icon: const Icon(Icons.delete_outline),
                                      label: const Text('删除'),
                                    ),
                                    const Spacer(),
                                    if (!a.isDefault)
                                      FilledButton.tonal(
                                        onPressed: () => _setDefault(a),
                                        child: const Text('设为默认'),
                                      ),
                                  ],
                                ),
                              ],
                            ),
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
    );
  }
}

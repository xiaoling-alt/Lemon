import 'package:flutter/material.dart';

import '../../core/network/api_client.dart';
import '../auth/login_page.dart';
import '../auth/auth_session.dart';
import 'address_model.dart';
import 'addresses_repository.dart';

class AddressEditArgs {
  const AddressEditArgs({this.address});

  final AddressModel? address;
}

class AddressEditPage extends StatefulWidget {
  const AddressEditPage({super.key, this.args});

  static const routeName = '/profile/addresses/edit';

  final AddressEditArgs? args;

  @override
  State<AddressEditPage> createState() => _AddressEditPageState();
}

class _AddressEditPageState extends State<AddressEditPage> {
  final _formKey = GlobalKey<FormState>();
  final _repo = AddressesRepository();

  late final TextEditingController _receiverController;
  late final TextEditingController _phoneController;
  late final TextEditingController _provinceController;
  late final TextEditingController _cityController;
  late final TextEditingController _districtController;
  late final TextEditingController _detailController;
  bool _isDefault = false;
  bool _submitting = false;

  AddressModel? get _editing => widget.args?.address;

  @override
  void initState() {
    super.initState();
    final a = _editing;
    _receiverController = TextEditingController(text: a?.receiver ?? '');
    _phoneController = TextEditingController(text: a?.phone ?? AuthSession.instance.phone);
    _provinceController = TextEditingController(text: a?.province ?? '');
    _cityController = TextEditingController(text: a?.city ?? '');
    _districtController = TextEditingController(text: a?.district ?? '');
    _detailController = TextEditingController(text: a?.detail ?? '');
    _isDefault = a?.isDefault ?? false;
  }

  @override
  void dispose() {
    _receiverController.dispose();
    _phoneController.dispose();
    _provinceController.dispose();
    _cityController.dispose();
    _districtController.dispose();
    _detailController.dispose();
    super.dispose();
  }

  void _toast(String message) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
  }

  String? _required(String? value, String label) {
    if ((value ?? '').trim().isEmpty) return '$label不能为空';
    return null;
  }

  String? _validatePhone(String? value) {
    final phone = (value ?? '').trim();
    final ok = RegExp(r'^1\d{10}$').hasMatch(phone);
    if (!ok) return '请输入 11 位手机号';
    return null;
  }

  Future<void> _submit() async {
    if (_submitting) return;
    if (!(_formKey.currentState?.validate() ?? false)) return;
    final navigator = Navigator.of(context);
    setState(() => _submitting = true);
    try {
      final input = AddressModel(
        id: _editing?.id ?? 0,
        receiver: _receiverController.text.trim(),
        phone: _phoneController.text.trim(),
        province: _provinceController.text.trim(),
        city: _cityController.text.trim(),
        district: _districtController.text.trim(),
        detail: _detailController.text.trim(),
        isDefault: _isDefault,
      );
      if (_editing == null) {
        await _repo.createAddress(input: input, isDefault: _isDefault);
      } else {
        await _repo.updateAddress(
          id: _editing!.id,
          input: input,
          isDefault: _isDefault,
        );
      }
      if (!context.mounted) return;
      navigator.pop(true);
    } catch (e) {
      if (!context.mounted) return;
      if (e is ApiException && e.statusCode == 401) {
        await navigator.pushNamed(LoginPage.routeName);
        _toast('请先登录');
        return;
      }
      _toast(e.toString());
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isEdit = _editing != null;
    return Scaffold(
      appBar: AppBar(title: Text(isEdit ? '编辑地址' : '新增地址')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            TextFormField(
              controller: _receiverController,
              validator: (v) => _required(v, '收货人'),
              decoration: const InputDecoration(
                labelText: '收货人',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _phoneController,
              keyboardType: TextInputType.phone,
              validator: _validatePhone,
              decoration: const InputDecoration(
                labelText: '手机号',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: TextFormField(
                    controller: _provinceController,
                    validator: (v) => _required(v, '省'),
                    decoration: const InputDecoration(
                      labelText: '省',
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: TextFormField(
                    controller: _cityController,
                    validator: (v) => _required(v, '市'),
                    decoration: const InputDecoration(
                      labelText: '市',
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _districtController,
              validator: (v) => _required(v, '区/县'),
              decoration: const InputDecoration(
                labelText: '区/县',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _detailController,
              validator: (v) => _required(v, '详细地址'),
              decoration: const InputDecoration(
                labelText: '详细地址（街道、门牌号等）',
                border: OutlineInputBorder(),
              ),
              maxLines: 2,
            ),
            const SizedBox(height: 10),
            SwitchListTile(
              value: _isDefault,
              onChanged: (v) => setState(() => _isDefault = v),
              title: const Text('设为默认地址'),
              subtitle: const Text('设为默认后，下单会优先使用该地址'),
            ),
            const SizedBox(height: 14),
            FilledButton.icon(
              onPressed: _submitting ? null : _submit,
              icon: const Icon(Icons.save_outlined),
              label: Text(_submitting ? '保存中...' : '保存'),
            ),
          ],
        ),
      ),
    );
  }
}


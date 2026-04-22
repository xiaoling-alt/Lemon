import 'package:flutter/material.dart';

import '../auth/auth_repository.dart';

class PasswordPage extends StatefulWidget {
  const PasswordPage({super.key});

  static const routeName = '/profile/password';

  @override
  State<PasswordPage> createState() => _PasswordPageState();
}

class _PasswordPageState extends State<PasswordPage> {
  final _formKey = GlobalKey<FormState>();
  final _repo = AuthRepository();

  final _currentController = TextEditingController();
  final _nextController = TextEditingController();
  final _confirmController = TextEditingController();

  bool _submitting = false;
  bool _obscureCurrent = true;
  bool _obscureNext = true;
  bool _obscureConfirm = true;
  String? _message;

  @override
  void dispose() {
    _currentController.dispose();
    _nextController.dispose();
    _confirmController.dispose();
    super.dispose();
  }

  String? _validateCurrent(String? value) {
    final v = (value ?? '').trim();
    if (v.length < 6) return '当前密码至少 6 位';
    return null;
  }

  String? _validateNext(String? value) {
    final v = (value ?? '').trim();
    if (v.length < 6) return '新密码至少 6 位';
    if (v == _currentController.text.trim()) return '新密码不能与当前密码相同';
    return null;
  }

  String? _validateConfirm(String? value) {
    if ((value ?? '').trim() != _nextController.text.trim()) {
      return '两次输入的新密码不一致';
    }
    return null;
  }

  Future<void> _submit() async {
    if (_submitting) return;
    setState(() => _message = null);
    if (!(_formKey.currentState?.validate() ?? false)) return;
    setState(() => _submitting = true);
    try {
      await _repo.changePassword(
        currentPassword: _currentController.text.trim(),
        newPassword: _nextController.text.trim(),
      );
      if (!mounted) return;
      setState(() => _message = '密码已更新，请使用新密码登录。');
      _currentController.clear();
      _nextController.clear();
      _confirmController.clear();
    } catch (e) {
      if (!mounted) return;
      setState(() => _message = e.toString());
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('修改密码')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            TextFormField(
              controller: _currentController,
              obscureText: _obscureCurrent,
              validator: _validateCurrent,
              autovalidateMode: AutovalidateMode.onUserInteraction,
              decoration: InputDecoration(
                labelText: '当前密码',
                border: const OutlineInputBorder(),
                suffixIcon: IconButton(
                  onPressed: () => setState(() => _obscureCurrent = !_obscureCurrent),
                  icon: Icon(
                    _obscureCurrent
                        ? Icons.visibility_off_outlined
                        : Icons.visibility_outlined,
                  ),
                ),
              ),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _nextController,
              obscureText: _obscureNext,
              validator: _validateNext,
              autovalidateMode: AutovalidateMode.onUserInteraction,
              decoration: InputDecoration(
                labelText: '新密码',
                border: const OutlineInputBorder(),
                suffixIcon: IconButton(
                  onPressed: () => setState(() => _obscureNext = !_obscureNext),
                  icon: Icon(
                    _obscureNext ? Icons.visibility_off_outlined : Icons.visibility_outlined,
                  ),
                ),
              ),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _confirmController,
              obscureText: _obscureConfirm,
              validator: _validateConfirm,
              autovalidateMode: AutovalidateMode.onUserInteraction,
              decoration: InputDecoration(
                labelText: '确认新密码',
                border: const OutlineInputBorder(),
                suffixIcon: IconButton(
                  onPressed: () => setState(() => _obscureConfirm = !_obscureConfirm),
                  icon: Icon(
                    _obscureConfirm
                        ? Icons.visibility_off_outlined
                        : Icons.visibility_outlined,
                  ),
                ),
              ),
            ),
            if (_message != null) ...[
              const SizedBox(height: 12),
              Text(_message!, style: Theme.of(context).textTheme.bodySmall),
            ],
            const SizedBox(height: 16),
            FilledButton.icon(
              onPressed: _submitting ? null : _submit,
              icon: const Icon(Icons.lock_reset_outlined),
              label: Text(_submitting ? '提交中...' : '保存新密码'),
            ),
          ],
        ),
      ),
    );
  }
}


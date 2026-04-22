import 'package:flutter/material.dart';

import 'auth_repository.dart';
import '../../core/network/api_client.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  static const routeName = '/auth/login';

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _formKey = GlobalKey<FormState>();
  final _repo = AuthRepository();
  final _phoneController = TextEditingController(text: '13800138000');
  final _passwordController = TextEditingController(text: '123456');
  final _nicknameController = TextEditingController(text: '柠檬用户');
  final _confirmPasswordController = TextEditingController();

  bool _isRegister = false;
  bool _submitting = false;
  bool _obscurePassword = true;
  bool _obscureConfirm = true;

  @override
  void dispose() {
    _phoneController.dispose();
    _passwordController.dispose();
    _nicknameController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_submitting) return;
    if (!(_formKey.currentState?.validate() ?? false)) {
      return;
    }
    final navigator = Navigator.of(context);
    final phone = _phoneController.text.trim();
    final password = _passwordController.text.trim();
    final nickname = _nicknameController.text.trim();
    setState(() => _submitting = true);
    try {
      if (_isRegister) {
        await _repo.register(phone: phone, password: password, nickname: nickname);
      } else {
        await _repo.login(phone: phone, password: password);
      }
      if (!mounted) return;
      _toast(_isRegister ? '注册成功，已自动登录' : '登录成功');
      if (navigator.canPop()) {
        navigator.pop(true);
      }
    } catch (e) {
      _toast(_friendlyError(e));
    } finally {
      if (mounted) {
        setState(() => _submitting = false);
      }
    }
  }

  void _toast(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }

  String _friendlyError(Object error) {
    if (error is ApiException) {
      if (error.statusCode == 401) return '手机号或密码错误';
      if (error.statusCode == 409) return '该手机号已注册';
      return error.message;
    }
    final text = error.toString();
    if (text.contains('duplicate key')) return '该手机号已注册';
    return text;
  }

  String? _validatePhone(String? value) {
    final phone = (value ?? '').trim();
    final ok = RegExp(r'^1\d{10}$').hasMatch(phone);
    if (!ok) return '请输入 11 位手机号';
    return null;
  }

  String? _validatePassword(String? value) {
    final password = (value ?? '').trim();
    if (password.length < 6) return '密码至少 6 位';
    return null;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(_isRegister ? '注册账号' : '登录账号')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            TextFormField(
              controller: _phoneController,
              keyboardType: TextInputType.phone,
              autovalidateMode: AutovalidateMode.onUserInteraction,
              validator: _validatePhone,
              decoration: const InputDecoration(
                labelText: '手机号',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _passwordController,
              obscureText: _obscurePassword,
              autovalidateMode: AutovalidateMode.onUserInteraction,
              validator: _validatePassword,
              decoration: InputDecoration(
                labelText: '密码',
                border: const OutlineInputBorder(),
                suffixIcon: IconButton(
                  onPressed: () =>
                      setState(() => _obscurePassword = !_obscurePassword),
                  icon: Icon(
                    _obscurePassword
                        ? Icons.visibility_off_outlined
                        : Icons.visibility_outlined,
                  ),
                ),
              ),
            ),
            if (_isRegister) ...[
              const SizedBox(height: 12),
              TextFormField(
                controller: _confirmPasswordController,
                obscureText: _obscureConfirm,
                autovalidateMode: AutovalidateMode.onUserInteraction,
                validator: (value) {
                  if (_validatePassword(value) != null) return '确认密码至少 6 位';
                  if ((value ?? '').trim() != _passwordController.text.trim()) {
                    return '两次输入的密码不一致';
                  }
                  return null;
                },
                decoration: InputDecoration(
                  labelText: '确认密码',
                  border: const OutlineInputBorder(),
                  suffixIcon: IconButton(
                    onPressed: () =>
                        setState(() => _obscureConfirm = !_obscureConfirm),
                    icon: Icon(
                      _obscureConfirm
                          ? Icons.visibility_off_outlined
                          : Icons.visibility_outlined,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _nicknameController,
                autovalidateMode: AutovalidateMode.onUserInteraction,
                validator: (value) {
                  final nickname = (value ?? '').trim();
                  if (nickname.isEmpty) return '昵称不能为空';
                  if (nickname.length > 50) return '昵称最多 50 个字符';
                  return null;
                },
                decoration: const InputDecoration(
                  labelText: '昵称',
                  border: OutlineInputBorder(),
                ),
              ),
            ],
            const SizedBox(height: 16),
            FilledButton(
              onPressed: _submitting ? null : _submit,
              child: Text(
                _submitting
                    ? '提交中...'
                    : (_isRegister ? '注册' : '登录'),
              ),
            ),
            TextButton(
              onPressed: _submitting
                  ? null
                  : () => setState(() {
                        _isRegister = !_isRegister;
                        _confirmPasswordController.clear();
                      }),
              child: Text(_isRegister ? '已有账号？去登录' : '没有账号？去注册'),
            ),
          ],
        ),
      ),
    );
  }
}

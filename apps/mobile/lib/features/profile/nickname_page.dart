import 'package:flutter/material.dart';

import '../auth/auth_repository.dart';
import '../auth/auth_session.dart';

class NicknamePage extends StatefulWidget {
  const NicknamePage({super.key});

  static const routeName = '/profile/nickname';

  @override
  State<NicknamePage> createState() => _NicknamePageState();
}

class _NicknamePageState extends State<NicknamePage> {
  final _formKey = GlobalKey<FormState>();
  final _repo = AuthRepository();
  late final TextEditingController _controller;

  bool _submitting = false;
  String? _message;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController(text: AuthSession.instance.nickname);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _toast(String text) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(text)));
  }

  String? _validate(String? value) {
    final v = (value ?? '').trim();
    if (v.isEmpty) return '昵称不能为空';
    if (v.length > 50) return '昵称最多 50 个字符';
    return null;
  }

  Future<void> _submit() async {
    if (_submitting) return;
    if (!(_formKey.currentState?.validate() ?? false)) return;
    final nickname = _controller.text.trim();
    setState(() {
      _submitting = true;
      _message = null;
    });
    try {
      await _repo.updateNickname(nickname: nickname);
      if (!mounted) return;
      setState(() => _message = '昵称更新成功');
      _toast('昵称已更新');
      Navigator.of(context).pop(true);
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
      appBar: AppBar(title: const Text('修改昵称')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            TextFormField(
              controller: _controller,
              validator: _validate,
              autovalidateMode: AutovalidateMode.onUserInteraction,
              decoration: const InputDecoration(
                labelText: '昵称',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 10),
            Text(
              '${_controller.text.trim().length}/50',
              style: Theme.of(context).textTheme.bodySmall,
              textAlign: TextAlign.right,
            ),
            if (_message != null) ...[
              const SizedBox(height: 10),
              Text(
                _message!,
                style: Theme.of(context).textTheme.bodySmall,
              ),
            ],
            const SizedBox(height: 14),
            FilledButton.icon(
              onPressed: _submitting ? null : _submit,
              icon: const Icon(Icons.save_outlined),
              label: Text(_submitting ? '保存中...' : '保存昵称'),
            ),
          ],
        ),
      ),
    );
  }
}


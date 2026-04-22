import 'package:flutter/material.dart';

import 'app.dart';
import 'features/auth/auth_session.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await AuthSession.instance.restore();
  runApp(const LemonPlanetApp());
}

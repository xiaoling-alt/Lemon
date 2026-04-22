import 'package:flutter/material.dart';

import 'features/articles/article_detail_page.dart';
import 'features/articles/article_model.dart';
import 'features/articles/articles_page.dart';
import 'features/auth/login_page.dart';
import 'features/cart/cart_page.dart';
import 'features/home/home_page.dart';
import 'features/profile/address_edit_page.dart';
import 'features/profile/addresses_page.dart';
import 'features/profile/nickname_page.dart';
import 'features/profile/password_page.dart';
import 'features/profile/points_info_page.dart';
import 'features/profile/profile_page.dart';
import 'features/profile/reviews_page.dart';
import 'features/products/product_detail_page.dart';
import 'features/products/product_model.dart';
import 'features/products/products_page.dart';

class LemonPlanetApp extends StatelessWidget {
  const LemonPlanetApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Lemon Planet',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorSchemeSeed: Colors.lightGreen,
        useMaterial3: true,
      ),
      initialRoute: HomePage.routeName,
      routes: {
        HomePage.routeName: (_) => const HomePage(),
        ProductsPage.routeName: (_) => const ProductsPage(),
        ArticlesPage.routeName: (_) => const ArticlesPage(),
        LoginPage.routeName: (_) => const LoginPage(),
        CartPage.routeName: (_) => const CartPage(),
        ProfilePage.routeName: (_) => const ProfilePage(),
        AddressesPage.routeName: (_) => const AddressesPage(),
        NicknamePage.routeName: (_) => const NicknamePage(),
        PasswordPage.routeName: (_) => const PasswordPage(),
        PointsInfoPage.routeName: (_) => const PointsInfoPage(),
        ReviewsPage.routeName: (_) => const ReviewsPage(),
      },
      onGenerateRoute: (settings) {
        if (settings.name == ProductDetailPage.routeName) {
          final product = settings.arguments as ProductModel;
          return MaterialPageRoute(
            builder: (_) => ProductDetailPage(product: product),
          );
        }
        if (settings.name == ArticleDetailPage.routeName) {
          final article = settings.arguments as ArticleModel;
          return MaterialPageRoute(
            builder: (_) => ArticleDetailPage(article: article),
          );
        }
        if (settings.name == AddressEditPage.routeName) {
          final args = settings.arguments as AddressEditArgs?;
          return MaterialPageRoute(
            builder: (_) => AddressEditPage(args: args),
          );
        }
        return null;
      },
    );
  }
}

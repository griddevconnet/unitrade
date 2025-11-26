import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart' show GoRouter, GoRoute, ShellRoute, GoRouterState;


import '../contexts/auth_context.dart';
import '../screens/splash_screen.dart';
import '../pages/auth/login_page.dart';
import '../pages/home/home_page.dart';
import '../pages/profile/profile_page.dart';
import '../pages/messages/messages_page.dart';
import '../pages/trade/trade_page.dart';
import '../widgets/bottom_navigation.dart';

class AppRouter {
  final AuthContext authContext;

  AppRouter(this.authContext);

  // Create the router instance
  late final router = GoRouter(
    refreshListenable: authContext,
    initialLocation: '/splash',
    routes: [
      // Splash Screen
      GoRoute(
        path: '/splash',
        pageBuilder: (context, state) => MaterialPage(
          key: state.pageKey,
          child: const SplashScreen(),
        ),
      ),
      // Login Screen
      GoRoute(
        path: '/login',
        pageBuilder: (context, state) => MaterialPage(
          key: state.pageKey,
          child: const LoginPage(),
        ),
      ),
      // Main App Shell
      ShellRoute(
        pageBuilder: (context, state, child) {
          return MaterialPage(
            key: state.pageKey,
            child: BottomNavigationWrapper(child: child),
          );
        },
        routes: [
          // Home
          GoRoute(
            path: '/',
            name: 'home',
            pageBuilder: (context, state) => MaterialPage(
              key: state.pageKey,
              child: const HomePage(),
            ),
          ),
          // Trade
          GoRoute(
            path: '/trade',
            name: 'trade',
            pageBuilder: (context, state) => MaterialPage(
              key: state.pageKey,
              child: const TradePage(),
            ),
          ),
          // Messages
          GoRoute(
            path: '/messages',
            name: 'messages',
            pageBuilder: (context, state) => MaterialPage(
              key: state.pageKey,
              child: const MessagesPage(),
            ),
          ),
          // Profile
          GoRoute(
            path: '/profile',
            name: 'profile',
            pageBuilder: (context, state) => MaterialPage(
              key: state.pageKey,
              child: const ProfilePage(),
            ),
          ),
        ],
      ),
    ],
    redirect: (BuildContext context, GoRouterState state) {
      final isSplash = state.matchedLocation == '/splash';
      final isLogin = state.matchedLocation == '/login';
      final loggedIn = authContext.isAuthenticated;

      // If we're on the splash screen, let it handle its own navigation
      if (isSplash) return null;

      // If not logged in and not going to login, redirect to login
      if (!loggedIn && !isLogin) return '/login';

      // If logged in and trying to go to login, go to home
      if (loggedIn && isLogin) return '/';

      // No redirect needed
      return null;
    },
  );
}

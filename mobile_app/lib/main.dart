import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';

import 'config/app_router.dart';
import 'contexts/auth_context.dart';
import 'contexts/theme_context.dart';

void main() {
  runApp(const UniTradeApp());
}

class UniTradeApp extends StatelessWidget {
  const UniTradeApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthContext()),
        ChangeNotifierProvider(create: (_) => ThemeContext()),
      ],
      child: Builder(
        builder: (context) {
          final authContext = Provider.of<AuthContext>(context);
          final appRouter = AppRouter(authContext).router;

          return Consumer<ThemeContext>(
            builder: (context, theme, child) {
              return MaterialApp.router(
                title: 'UniTrade',
                theme: ThemeData(
                  primarySwatch: Colors.blue,
                  useMaterial3: true,
                  fontFamily: GoogleFonts.poppins().fontFamily,
                  colorScheme: ColorScheme.fromSeed(
                    seedColor: Colors.blue,
                    primary: Colors.blue,
                    secondary: Colors.blue.shade900,
                  ),
                  appBarTheme: const AppBarTheme(
                    elevation: 0,
                    backgroundColor: Colors.transparent,
                  ),
                  bottomNavigationBarTheme: const BottomNavigationBarThemeData(
                    elevation: 0,
                    selectedItemColor: Colors.blue,
                    unselectedItemColor: Colors.grey,
                    showUnselectedLabels: true,
                  ),
                ),
                darkTheme: ThemeData.dark(useMaterial3: true).copyWith(
                  colorScheme: ColorScheme.fromSeed(
                    seedColor: Colors.blue,
                    primary: Colors.blue,
                    secondary: Colors.blue.shade900,
                  ),
                  appBarTheme: const AppBarTheme(
                    elevation: 0,
                    backgroundColor: Colors.transparent,
                  ),
                  bottomNavigationBarTheme: const BottomNavigationBarThemeData(
                    elevation: 0,
                    selectedItemColor: Colors.blue,
                    unselectedItemColor: Colors.grey,
                    showUnselectedLabels: true,
                  ),
                ),
                themeMode: theme.themeMode,
                debugShowCheckedModeBanner: false,
                routerConfig: appRouter,
              );
            },
          );
        },
      ),
    );
  }
}

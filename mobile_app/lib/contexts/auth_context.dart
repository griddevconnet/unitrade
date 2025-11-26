import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../config/api_config.dart';

class AuthContext with ChangeNotifier {
  bool _isAuthenticated = false;
  String? _userId;
  String? _token;
  String? _role;
  DateTime? _expiryDate;

  bool get isAuthenticated => _isAuthenticated;
  String? get userId => _userId;
  String? get role => _role;

  Future<void> login(String email, String password) async {
    try {
      final response = await http.post(
        Uri.parse('${ApiConfig.baseUrl}/login'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({'email': email, 'password': password}),
      );

      if (response.statusCode == 200) {
        final responseData = json.decode(response.body);
        if (responseData['success']) {
          _isAuthenticated = true;
          _userId = responseData['user']['_id'];
          _token = responseData['token'];
          _role = responseData['user']['role'];
          _expiryDate = DateTime.now().add(const Duration(hours: 1));
          notifyListeners();
        } else {
          throw Exception(responseData['message'] ?? 'Invalid credentials');
        }
      } else {
        throw Exception('Failed to log in');
      }
    } catch (e) {
      rethrow;
    }
  }

  Future<void> register({
    required String email,
    required String password,
    required Map<String, dynamic> userData,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('${ApiConfig.baseUrl}/register'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({
          'email': email,
          'password': password,
          'userData': userData,
        }),
      );

      if (response.statusCode == 200) {
        final responseData = json.decode(response.body);
        if (responseData['success']) {
          _isAuthenticated = true;
          _userId = responseData['user']['_id'];
          _token = responseData['token'];
          _role = responseData['user']['role'];
          _expiryDate = DateTime.now().add(const Duration(hours: 1));
          notifyListeners();
        } else {
          throw Exception(responseData['message'] ?? 'Registration failed');
        }
      } else {
        throw Exception('Failed to register');
      }
    } catch (e) {
      rethrow;
    }
  }

  Future<void> logout() async {
    _isAuthenticated = false;
    _userId = null;
    _token = null;
    _role = null;
    _expiryDate = null;
    notifyListeners();
  }

  bool isTokenValid() {
    if (_expiryDate == null) return false;
    return _expiryDate!.isAfter(DateTime.now());
  }
}

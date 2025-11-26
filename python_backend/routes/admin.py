from flask import Blueprint, request, jsonify, g
from firebase_admin import auth
from functools import wraps

admin_bp = Blueprint('admin_bp', __name__)

# Decorator to protect routes and check for admin role
def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        id_token = request.headers.get('Authorization')
        if not id_token:
            return jsonify({'error': 'Authorization token is missing'}), 401
        
        # The token might be prefixed with 'Bearer '
        if ' ' in id_token:
            id_token = id_token.split(' ')[1]

        try:
            decoded_token = auth.verify_id_token(id_token)
            # Check for admin custom claim
            if decoded_token.get('role') != 'admin':
                return jsonify({'error': 'Admin privileges required'}), 403
            # Pass the user object to the route
            g.user = decoded_token
        except auth.InvalidIdTokenError:
            return jsonify({'error': 'Invalid authorization token'}), 401
        except Exception as e:
            return jsonify({'error': f'An error occurred: {str(e)}'}), 500

        return f(g.user, *args, **kwargs)
    return decorated_function

@admin_bp.route('/admin/pending-sellers', methods=['GET'])
@admin_required
def get_pending_sellers(current_user):
    """Lists all users with role 'professional_seller' and status 'pending_review'."""
    try:
        pending_sellers = []
        page = auth.list_users()
        while page:
            for user in page.users:
                claims = user.custom_claims or {}
                if claims.get('role') == 'professional_seller' and claims.get('status') == 'pending_review':
                    pending_sellers.append({
                        'uid': user.uid,
                        'email': user.email,
                        'displayName': user.display_name,
                        # Add any other user data you stored in Firestore/RTDB
                    })
            page = page.get_next_page()
        return jsonify(pending_sellers), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/admin/verify-seller/<uid>', methods=['POST'])
@admin_required
def verify_seller(current_user, uid):
    """Updates a seller's status to 'approved' or 'rejected'."""
    data = request.get_json()
    new_status = data.get('status')

    if new_status not in ['approved', 'rejected']:
        return jsonify({'error': 'Invalid status provided. Must be "approved" or "rejected".'}), 400

    try:
        user = auth.get_user(uid)
        current_claims = user.custom_claims or {}
        
        # Update only the status, preserving other claims like role
        updated_claims = {**current_claims, 'status': new_status}
        
        auth.set_custom_user_claims(uid, updated_claims)
        return jsonify({'message': f'User {uid} status updated to {new_status}.'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@admin_bp.route('/admin/admins', methods=['GET'])
@admin_required
def get_admins(current_user):
    """Lists all users with the admin role."""
    try:
        admins = []
        page = auth.list_users()
        while page:
            for user in page.users:
                if user.custom_claims and user.custom_claims.get('role') == 'admin':
                    admins.append({
                        'uid': user.uid,
                        'email': user.email,
                        'displayName': user.display_name,
                    })
            page = page.get_next_page()
        return jsonify(admins), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/admin/admins', methods=['POST'])
@admin_required
def add_admin(current_user):
    """Promotes a user to admin by their email."""
    data = request.get_json()
    email = data.get('email')
    if not email:
        return jsonify({'error': 'Email is required'}), 400
    try:
        user = auth.get_user_by_email(email)
        claims = user.custom_claims or {}
        claims['role'] = 'admin'
        claims['status'] = 'approved'
        auth.set_custom_user_claims(user.uid, claims)
        new_admin = {'uid': user.uid, 'email': user.email, 'displayName': user.display_name}
        return jsonify({'message': f'User {email} has been promoted to admin.', 'admin': new_admin}), 200
    except auth.UserNotFoundError:
        return jsonify({'error': 'User not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@admin_bp.route('/admin/admins/<uid>', methods=['DELETE'])
@admin_required
def remove_admin(current_user, uid):
    """Removes admin privileges from a user, demoting them to buyer."""
    requesting_admin_uid = current_user.get('uid')
    if requesting_admin_uid == uid:
        return jsonify({'error': 'Admins cannot remove their own privileges.'}), 403

    try:
        user = auth.get_user(uid)
        claims = user.custom_claims or {}
        claims['role'] = 'buyer'
        auth.set_custom_user_claims(user.uid, claims)
        return jsonify({'message': f'User {user.email} has been demoted to buyer.'}), 200
    except auth.UserNotFoundError:
        return jsonify({'error': 'User not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


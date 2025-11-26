from flask import Blueprint, request, jsonify
from firebase_admin import auth, firestore

auth_bp = Blueprint('auth_bp', __name__)

# Get a reference to the Firestore database
db = firestore.client()

@auth_bp.route('/register', methods=['POST'])
def register_user():
    """Handles user registration, creating a user in Firebase Auth and a document in Firestore."""
    data = request.get_json()
    if not data:
        return jsonify({'success': False, 'message': 'Invalid data'}), 400

    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'buyer') # Default to 'buyer'

    if not email or not password:
        return jsonify({'success': False, 'message': 'Email and password are required'}), 400

    try:
        # Step 1: Create user in Firebase Authentication
        user_record = auth.create_user(
            email=email,
            password=password,
            display_name=f"{data.get('firstName', '')} {data.get('lastName', '')}".strip()
        )
        uid = user_record.uid

        # Step 2: Set custom claims for role-based access control
        claims = {}
        seller_type = data.get('sellerType') # 'student' or 'professional'

        if role == 'seller':
            if seller_type == 'student':
                claims = {'role': 'seller', 'sellerType': 'student', 'status': 'pending_verification'}
            elif seller_type == 'professional':
                claims = {'role': 'seller', 'sellerType': 'professional', 'status': 'pending_review'}
            else: # Fallback for seller without a type, should not happen in normal flow
                claims = {'role': 'seller', 'sellerType': None, 'status': 'approved'}
        else: # For 'buyer'
            claims = {'role': 'buyer', 'status': 'approved'}
        
        # Check if this is the very first user to make them an admin
        page = auth.list_users(max_results=1)
        if len(page.users) <= 1:
            claims['role'] = 'admin'
            claims['status'] = 'approved'

        auth.set_custom_user_claims(uid, claims)

        # Step 3: Save user profile data to Firestore
        # Do not store the password in the database
        profile_data = {key: value for key, value in data.items() if key != 'password'}
        profile_data['uid'] = uid
        profile_data['createdAt'] = firestore.SERVER_TIMESTAMP
        profile_data.update(claims) # Store role and status in Firestore for easy querying

        db.collection('users').document(uid).set(profile_data)

        return jsonify({'success': True, 'message': 'User registered successfully', 'uid': uid}), 201

    except auth.EmailAlreadyExistsError:
        return jsonify({'success': False, 'message': 'Email already in use'}), 409
    except Exception as e:
        # Clean up the created user if subsequent steps fail
        if 'uid' in locals():
            auth.delete_user(uid)
        return jsonify({'success': False, 'message': f'An unexpected error occurred: {str(e)}'}), 500


@auth_bp.route('/finalize-verification', methods=['POST'])
def finalize_verification():
    """Finalizes a user's status after they have verified their email."""
    # The user's identity is confirmed by the Firebase Auth token processed by a frontend middleware/decorator
    # For this implementation, we assume a middleware provides the user's UID.
    # In a real app, you'd use a decorator like @token_required
    data = request.get_json()
    uid = data.get('uid')
    if not uid:
        return jsonify({'success': False, 'message': 'User ID is required'}), 400

    try:
        user_record = auth.get_user(uid)
        claims = user_record.custom_claims

        # Check if user has verified their email and their status is pending
        if user_record.email_verified and claims.get('status') == 'pending_verification':
            # Update claims
            new_claims = claims.copy()
            new_claims['status'] = 'approved'
            auth.set_custom_user_claims(uid, new_claims)

            # Update Firestore document
            user_ref = db.collection('users').document(uid)
            user_ref.update({'status': 'approved'})
            
            return jsonify({'success': True, 'message': 'User status updated to approved.'}), 200
        
        return jsonify({'success': False, 'message': 'No status update required or user not eligible.'}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': f'An error occurred: {str(e)}'}), 500

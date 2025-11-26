from flask import Blueprint, jsonify, request
from firebase_admin import firestore

orders_bp = Blueprint('orders', __name__)

db = firestore.client()

@orders_bp.route('/orders', methods=['GET'])
def get_orders():
    try:
        user_id = request.args.get('userId')
        
        # Query orders collection
        orders_ref = db.collection('orders')
        
        if user_id:
            # Get orders for specific user
            orders = orders_ref.where('userId', '==', user_id).stream()
        else:
            # Get all orders
            orders = orders_ref.stream()
        
        # Convert Firestore documents to list of dictionaries
        orders_list = []
        for order in orders:
            order_data = order.to_dict()
            order_data['id'] = order.id
            orders_list.append(order_data)
        
        return jsonify(orders_list)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

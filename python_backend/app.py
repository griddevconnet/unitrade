import os
import firebase_admin
from firebase_admin import credentials
from flask import Flask, jsonify
from routes.orders import orders_bp
from routes.admin import admin_bp
from routes.auth import auth_bp
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Register blueprints
app.register_blueprint(orders_bp, url_prefix='/api')
app.register_blueprint(admin_bp, url_prefix='/api')
app.register_blueprint(auth_bp, url_prefix='/api')

# Initialize Firebase Admin SDK
# IMPORTANT:
# 1. Download your Service Account Key JSON file from the Firebase Console:
#    Project settings > Service accounts > Generate new private key
# 2. Save the file as 'serviceAccountKey.json' in this directory or
#    set the GOOGLE_APPLICATION_CREDENTIALS environment variable in your .env file.
try:
    # Path to your service account key file
    cred_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS", "serviceAccountKey.json")
    cred = credentials.Certificate(cred_path)
    firebase_admin.initialize_app(cred)
    print("Firebase App initialized successfully.")
except Exception as e:
    print(f"Error initializing Firebase App: {e}")


@app.route('/')
def hello_world():
    return jsonify({"message": "Hello from your Python backend!"})




if __name__ == '__main__':
    # Use 0.0.0.0 to make the server accessible from outside the container
    app.run(host='0.0.0.0', port=5001, debug=True)

from flask import Flask, request, jsonify, send_from_directory
import os
from werkzeug.utils import secure_filename
import uuid
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5MB max file size

# Create uploads directory if it doesn't exist
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# Helper function to check if file extension is allowed
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/api/upload', methods=['POST'])
def upload_file():
    # Check if the post request has the file part
    if 'file' not in request.files:
        return jsonify({'success': False, 'error': 'No file part'}), 400
    
    file = request.files['file']
    
    # If user does not select file, browser also submits an empty part without filename
    if file.filename == '':
        return jsonify({'success': False, 'error': 'No selected file'}), 400
    
    if file and allowed_file(file.filename):
        # Generate a unique filename to prevent collisions
        original_filename = secure_filename(file.filename)
        file_extension = original_filename.rsplit('.', 1)[1].lower()
        unique_filename = f"{uuid.uuid4().hex}.{file_extension}"
        
        # Save the file
        file_path = os.path.join(UPLOAD_FOLDER, unique_filename)
        file.save(file_path)
        
        # Generate the URL for the uploaded file
        file_url = f"http://localhost:5001/uploads/{unique_filename}"
        
        return jsonify({
            'success': True,
            'url': file_url,
            'filename': unique_filename
        })
    
    return jsonify({'success': False, 'error': 'File type not allowed'}), 400

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)

@app.route('/api/images', methods=['GET'])
def list_images():
    try:
        images = []
        for filename in os.listdir(UPLOAD_FOLDER):
            if allowed_file(filename):
                images.append({
                    'filename': filename,
                    'url': f"http://localhost:5001/uploads/{filename}"
                })
        return jsonify({'success': True, 'images': images})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/')
def index():
    return jsonify({
        'status': 'running',
        'message': 'UniTrade Image Server is running',
        'endpoints': {
            'upload': '/api/upload',
            'view': '/uploads/<filename>',
            'list': '/api/images'
        }
    })

if __name__ == '__main__':
    print(f"Starting image server on port 5001")
    print(f"Upload directory: {UPLOAD_FOLDER}")
    app.run(host='0.0.0.0', port=5001, debug=True)

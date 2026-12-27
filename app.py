from flask import Flask, send_from_directory, jsonify, request
import os

app = Flask(__name__, static_folder='.', template_folder='.')

# Allow cross-origin requests for local development
from flask_cors import CORS
CORS(app)

# Serve HTML files
@app.route('/')
def home():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    if os.path.exists(path):
        return send_from_directory('.', path)
    return "File not found", 404

# Mock API Endpoint for Login
@app.route('/api/login', methods=['POST'])
def api_login():
    data = request.get_json()
    email = data.get('email', '')
    password = data.get('password', '')
    
    # Dummy authentication logic
    if email == 'admin@ptut.edu.pk' and password == 'admin':
        return jsonify({
            'success': True,
            'message': 'Login successful. Welcome to ASTC.',
            'token': 'mock_jwt_token_12345'
        })
    else:
        return jsonify({
            'success': False,
            'message': 'Invalid credentials. Please try again.'
        }), 401

if __name__ == '__main__':
    # Run the server on port 5000
    print("Starting Flask Backend on http://localhost:5000")
    app.run(debug=True, port=5000)

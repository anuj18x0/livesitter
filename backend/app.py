from flask import Flask, request, jsonify
from flask_cors import CORS
from config import CORS_ORIGINS, UPLOAD_FOLDER, MAX_CONTENT_LENGTH
from database import init_db
from routes.overlays import overlays_bp
from routes.stream import stream_bp
from routes.health import health_bp

# Initialize Flask app
app = Flask(__name__)
CORS(app, origins=CORS_ORIGINS)

# Configuration
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH

# Initialize database
init_db()

# Register blueprints
app.register_blueprint(overlays_bp)
app.register_blueprint(stream_bp)
app.register_blueprint(health_bp)

if __name__ == "__main__":
    print("=" * 60)
    print("🎥 RTSP Livestream Overlay Application")
    print("=" * 60)
    print(f"Server: http://localhost:5000")
    print(f"Frontend: http://localhost:5173")
    print("=" * 60)
    app.run(debug=True, host="0.0.0.0", port=5000)

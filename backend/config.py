
import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB Configuration
MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://anuj:Anuj2406@livesitter.r0kx5zz.mongodb.net/?appName=livesitter")

# CORS Origins
CORS_ORIGINS = ["http://localhost:5173", "http://localhost:3000"]

# Directory Configuration
BASE_DIR = os.path.dirname(__file__)
HLS_OUTPUT_DIR = os.path.join(BASE_DIR, "static", "hls")
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")

# File Upload Configuration
MAX_CONTENT_LENGTH = 500 * 1024 * 1024  # 500MB

# Ensure directories exist
os.makedirs(HLS_OUTPUT_DIR, exist_ok=True)
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

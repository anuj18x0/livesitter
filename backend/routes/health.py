from flask import Blueprint, jsonify
from database import check_db_health
from services.ffmpeg_service import get_stream_status

health_bp = Blueprint('health', __name__)

@health_bp.route("/api/health", methods=["GET"])
def health_check():
    """Health check endpoint"""
    db_status = check_db_health()
    stream_status = get_stream_status()
    
    return jsonify({
        "status": "ok",
        "database": db_status,
        "stream": {
            "is_streaming": stream_status["is_streaming"],
            "has_url": stream_status["rtsp_url"] is not None
        }
    })

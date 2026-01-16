from flask import Blueprint, request, jsonify
import uuid
import os
import time
from config import UPLOAD_FOLDER
from services.ffmpeg_service import start_stream, stop_stream, get_stream_status

stream_bp = Blueprint('stream', __name__)

@stream_bp.route("/api/stream/status", methods=["GET"])
def stream_status():
    """Get current stream status"""
    status = get_stream_status()
    return jsonify({
        "rtsp_url": status["rtsp_url"],
        "hls_url": status["hls_url"],
        "is_streaming": status["is_streaming"]
    })


@stream_bp.route("/api/stream/upload", methods=["POST"])
def upload_video():
    """Upload a local video file to be streamed"""
    try:
        if 'video' not in request.files:
            return jsonify({"error": "No video file provided"}), 400
        
        file = request.files['video']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Save the uploaded file
        filename = f"{uuid.uuid4()}_{file.filename}"
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)
        
        # Return the local file path to be used as stream source
        return jsonify({
            "success": True,
            "filepath": filepath,
            "filename": filename
        }), 200
    except Exception as e:
        print(f"Error uploading video: {e}")
        return jsonify({"error": str(e)}), 500


@stream_bp.route("/api/stream/start", methods=["POST"])
def start_stream_endpoint():
    """Start streaming from RTSP URL or local file"""
    data = request.get_json()
    source_url = data.get("rtsp_url") or data.get("url") or data.get("filepath")
    
    if not source_url:
        return jsonify({"error": "Source URL or filepath is required"}), 400
    
    # Check if it's already an HLS URL - bypass FFmpeg conversion
    if source_url.startswith(("http://", "https://")) and (".m3u8" in source_url or "hls" in source_url.lower()):
        print(f"✓ Direct HLS URL detected, bypassing FFmpeg: {source_url}")
        
        # Update stream status manually
        from services.ffmpeg_service import current_stream
        current_stream["rtsp_url"] = source_url
        current_stream["hls_url"] = source_url
        current_stream["is_streaming"] = True
        
        return jsonify({
            "rtsp_url": source_url,
            "hls_url": source_url,
            "is_streaming": True
        })
    
    # Check if it's a local file path
    is_local_file = os.path.isfile(source_url)
    
    # Validate URL format for RTSP/RTMP if not a local file
    if not is_local_file and not source_url.startswith(("rtsp://", "rtmp://", "http://", "https://")):
        return jsonify({"error": "Invalid stream URL format"}), 400
    
    success = start_stream(source_url)
    
    if success:
        status = get_stream_status()
        # Add cache-busting timestamp to HLS URL
        cache_buster = str(int(time.time() * 1000))
        hls_url_with_cache = f"{status['hls_url']}?t={cache_buster}"
        
        return jsonify({
            "rtsp_url": status["rtsp_url"],
            "hls_url": hls_url_with_cache,
            "is_streaming": status["is_streaming"]
        })
    else:
        return jsonify({"error": "Failed to start stream. Make sure FFmpeg is installed."}), 500


@stream_bp.route("/api/stream/stop", methods=["POST"])
def stop_stream_endpoint():
    """Stop the current stream"""
    stop_stream()
    return jsonify({"message": "Stream stopped"})

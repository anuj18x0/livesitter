from flask import Blueprint, request, jsonify
from bson import ObjectId
from datetime import datetime
import uuid
from database import get_db, is_memory_db, get_memory_overlays
from utils.serializers import serialize_overlay

overlays_bp = Blueprint('overlays', __name__)

@overlays_bp.route("/api/overlays", methods=["GET"])
def get_overlays():
    """Get all overlays for a specific stream"""
    stream_url = request.args.get('stream_url')
    
    if is_memory_db():
        overlays = get_memory_overlays().values()
        if stream_url:
            overlays = [o for o in overlays if o.get('stream_url') == stream_url]
        return jsonify([serialize_overlay(o) for o in overlays])
    
    db = get_db()
    if stream_url:
        overlays = db.overlays.find({'stream_url': stream_url})
    else:
        overlays = db.overlays.find()
    
    return jsonify([serialize_overlay(o) for o in overlays])


@overlays_bp.route("/api/overlays/<overlay_id>", methods=["GET"])
def get_overlay(overlay_id):
    """Get a single overlay by ID"""
    try:
        if is_memory_db():
            overlay = get_memory_overlays().get(overlay_id)
            if overlay:
                return jsonify(serialize_overlay(overlay))
            return jsonify({"error": "Overlay not found"}), 404
        
        db = get_db()
        overlay = db.overlays.find_one({"_id": ObjectId(overlay_id)})
        if overlay:
            return jsonify(serialize_overlay(overlay))
        return jsonify({"error": "Overlay not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@overlays_bp.route("/api/overlays", methods=["POST"])
def create_overlay():
    """Create a new overlay for a specific stream"""
    data = request.get_json()
    
    # Validate required fields
    if not data.get("type") or data["type"] not in ["text", "image"]:
        return jsonify({"error": "Invalid overlay type. Must be 'text' or 'image'"}), 400
    
    if not data.get("content"):
        return jsonify({"error": "Content is required"}), 400
    
    if not data.get("stream_url"):
        return jsonify({"error": "Stream URL is required"}), 400
    
    overlay = {
        "type": data["type"],
        "content": data["content"],
        "stream_url": data["stream_url"],
        "position": data.get("position", {"x": 50, "y": 50}),
        "size": data.get("size", {"width": 200, "height": 50}),
        "style": data.get("style", {}),
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    if is_memory_db():
        overlay_id = str(uuid.uuid4())
        overlay["_id"] = overlay_id
        get_memory_overlays()[overlay_id] = overlay
        print(f"✓ Overlay created in memory: {overlay_id} for stream: {data['stream_url']}")
    else:
        db = get_db()
        result = db.overlays.insert_one(overlay)
        overlay["_id"] = result.inserted_id
        print(f"✓ Overlay saved to MongoDB: {result.inserted_id} for stream: {data['stream_url']}")
    
    return jsonify(serialize_overlay(overlay)), 201


@overlays_bp.route("/api/overlays/<overlay_id>", methods=["PUT"])
def update_overlay(overlay_id):
    """Update an existing overlay"""
    try:
        data = request.get_json()
        
        # Build update document
        update_fields = {}
        
        if "type" in data:
            if data["type"] not in ["text", "image"]:
                return jsonify({"error": "Invalid overlay type"}), 400
            update_fields["type"] = data["type"]
        
        if "content" in data:
            update_fields["content"] = data["content"]
        
        if "position" in data:
            update_fields["position"] = data["position"]
        
        if "size" in data:
            update_fields["size"] = data["size"]
        
        if "style" in data:
            update_fields["style"] = data["style"]
        
        update_fields["updated_at"] = datetime.utcnow()
        
        if is_memory_db():
            overlay = get_memory_overlays().get(overlay_id)
            if overlay:
                overlay.update(update_fields)
                print(f"✓ Overlay updated in memory: {overlay_id}")
                return jsonify(serialize_overlay(overlay))
            return jsonify({"error": "Overlay not found"}), 404
        
        db = get_db()
        result = db.overlays.find_one_and_update(
            {"_id": ObjectId(overlay_id)},
            {"$set": update_fields},
            return_document=True
        )
        
        if result:
            print(f"✓ Overlay updated in MongoDB: {overlay_id}")
            return jsonify(serialize_overlay(result))
        return jsonify({"error": "Overlay not found"}), 404
        
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@overlays_bp.route("/api/overlays/<overlay_id>", methods=["DELETE"])
def delete_overlay(overlay_id):
    """Delete an overlay"""
    try:
        if is_memory_db():
            if overlay_id in get_memory_overlays():
                del get_memory_overlays()[overlay_id]
                print(f"✓ Overlay deleted from memory: {overlay_id}")
                return jsonify({"message": "Overlay deleted successfully"})
            return jsonify({"error": "Overlay not found"}), 404
        
        db = get_db()
        result = db.overlays.delete_one({"_id": ObjectId(overlay_id)})
        
        if result.deleted_count > 0:
            print(f"✓ Overlay deleted from MongoDB: {overlay_id}")
            return jsonify({"message": "Overlay deleted successfully"})
        return jsonify({"error": "Overlay not found"}), 404
        
    except Exception as e:
        return jsonify({"error": str(e)}), 400

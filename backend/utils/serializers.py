from datetime import datetime

def serialize_overlay(overlay):
    """Convert MongoDB overlay document to JSON-serializable dict"""
    return {
        "_id": str(overlay["_id"]),
        "type": overlay.get("type"),
        "content": overlay.get("content"),
        "position": overlay.get("position", {"x": 0, "y": 0}),
        "size": overlay.get("size", {"width": 200, "height": 50}),
        "style": overlay.get("style", {}),
        "created_at": overlay.get("created_at", datetime.utcnow()).isoformat(),
        "updated_at": overlay.get("updated_at", datetime.utcnow()).isoformat()
    }

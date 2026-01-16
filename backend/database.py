from pymongo import MongoClient
from config import MONGO_URI

# Database connection
client = None
db = None
use_memory_db = False
in_memory_overlays = {}

def init_db():
    """Initialize database connection"""
    global client, db, use_memory_db
    
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        # Test connection
        client.admin.command("ping")
        db = client.get_database("livesitter")
        print("✓ MongoDB connected successfully")
    except Exception as e:
        print(f"⚠ MongoDB not available: {e}")
        print("⚠ Using in-memory storage (data will not persist)")
        use_memory_db = True

def get_db():
    """Get database instance"""
    return db

def is_memory_db():
    """Check if using in-memory database"""
    return use_memory_db

def get_memory_overlays():
    """Get in-memory overlays storage"""
    return in_memory_overlays

def check_db_health():
    """Check database connection health"""
    if use_memory_db:
        return "in-memory"
    
    try:
        client.admin.command("ping")
        return "connected"
    except Exception:
        return "disconnected"

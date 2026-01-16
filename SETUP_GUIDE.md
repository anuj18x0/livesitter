# Complete Setup Guide - RTSP Livestream Overlay Application

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Prerequisites Installation](#prerequisites-installation)
3. [Project Setup](#project-setup)
4. [Configuration](#configuration)
5. [Running the Application](#running-the-application)
6. [Docker Deployment](#docker-deployment)
7. [Stream Source Setup](#stream-source-setup)

---

## System Requirements

### Minimum Requirements
- **OS**: Windows 10+, macOS 10.14+, or Linux (Ubuntu 18.04+)
- **CPU**: Dual-core processor (Intel/AMD equivalent)
- **RAM**: 4GB minimum (8GB recommended)
- **Disk Space**: 2GB available
- **Network**: Internet connection for HLS/RTSP

### Software Requirements
- **Python**: 3.9 or higher
- **Node.js**: 18.0 or higher
- **npm**: 9.0 or higher
- **FFmpeg**: Latest version
- **MongoDB**: Local or cloud (Atlas)

---

## Prerequisites Installation

### Windows

#### 1. Install Python 3.9+
```bash
# Download from https://www.python.org/downloads/
# Or use Windows Package Manager:
winget install Python.Python.3.11

# Verify installation:
python --version
```

#### 2. Install Node.js & npm
```bash
# Download from https://nodejs.org/
# Or use Windows Package Manager:
winget install OpenJS.NodeJS

# Verify installation:
node --version
npm --version
```

#### 3. Install FFmpeg
```bash
# Option A: Windows Package Manager
winget install FFmpeg

# Option B: Download from https://ffmpeg.org/download.html
# Extract and add to PATH

# Verify installation:
ffmpeg -version
```

#### 4. Install MongoDB
```bash
# Option A: MongoDB Atlas (Cloud - Recommended)
# Visit https://mongodb.com/cloud/atlas
# Create free account and cluster

# Option B: Local MongoDB
winget install MongoDB.Server

# Verify installation:
mongod --version
```

---

### macOS

#### 1. Install Python 3.9+
```bash
# Using Homebrew:
brew install python@3.11

# Verify:
python3 --version
```

#### 2. Install Node.js & npm
```bash
# Using Homebrew:
brew install node

# Verify:
node --version
npm --version
```

#### 3. Install FFmpeg
```bash
# Using Homebrew:
brew install ffmpeg

# Verify:
ffmpeg -version
```

#### 4. Install MongoDB
```bash
# Option A: MongoDB Atlas (Cloud - Recommended)
# Visit https://mongodb.com/cloud/atlas

# Option B: Local MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB:
brew services start mongodb-community
```

---

### Linux (Ubuntu/Debian)

#### 1. Install Python 3.9+
```bash
sudo apt update
sudo apt install python3.11 python3.11-venv

# Verify:
python3 --version
```

#### 2. Install Node.js & npm
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install nodejs

# Verify:
node --version
npm --version
```

#### 3. Install FFmpeg
```bash
sudo apt install ffmpeg

# Verify:
ffmpeg -version
```

#### 4. Install MongoDB
```bash
# Option A: MongoDB Atlas (Cloud - Recommended)
# Visit https://mongodb.com/cloud/atlas

# Option B: Using Docker:
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

## Project Setup

### Step 1: Clone Repository
```bash
git clone https://github.com/yourusername/live-sitter-2.git
cd live-sitter-2
```

### Step 2: Backend Setup

#### Create Virtual Environment
```bash
# Windows:
python -m venv venv
venv\Scripts\activate

# macOS/Linux:
python3 -m venv venv
source venv/bin/activate
```

#### Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

#### Create .env File
```bash
# Windows:
copy .env.example .env

# macOS/Linux:
cp .env.example .env
```

#### Edit .env
```bash
# Windows:
notepad .env

# macOS/Linux:
nano .env
```

**Required Environment Variables:**
```env
# MongoDB Connection
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/rtsp_overlays?retryWrites=true&w=majority

# Flask Configuration
FLASK_ENV=development
FLASK_DEBUG=True
SECRET_KEY=your-secret-key-here

# CORS Configuration
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# File Upload
MAX_CONTENT_LENGTH=524288000  # 500MB in bytes
UPLOAD_FOLDER=static/uploads

# Server
HOST=0.0.0.0
PORT=5000
```

### Step 3: Frontend Setup

```bash
# Navigate to frontend
cd ../frontend

# Install dependencies
npm install

# Create .env file (if needed)
# For frontend, create .env.local
```

**Frontend .env.local (optional):**
```env
VITE_API_URL=http://localhost:5000
VITE_STREAM_TIMEOUT=5000
```

---

## Configuration

### Backend Configuration

#### Database Configuration

**Option A: MongoDB Atlas (Cloud)**

1. Visit https://mongodb.com/cloud/atlas
2. Create free account
3. Create a new cluster
4. Go to Database Access → Add Database User
5. Go to Network Access → Add IP Address (or allow all: 0.0.0.0/0)
6. Go to Clusters → Connect → Get Connection String
7. Copy connection string format:
   ```
   mongodb+srv://username:password@cluster0.mongodb.net/database?retryWrites=true&w=majority
   ```
8. Paste in `.env` as `MONGO_URI`

**Option B: Local MongoDB**

```env
# For local MongoDB on default port:
MONGO_URI=mongodb://localhost:27017/rtsp_overlays

# Or with authentication:
MONGO_URI=mongodb://username:password@localhost:27017/rtsp_overlays
```

#### FFmpeg Configuration

The application automatically detects FFmpeg. If not found:

**Windows:**
```bash
# Add to PATH manually or specify in .env:
FFMPEG_PATH=C:\ffmpeg\bin\ffmpeg.exe
FFPROBE_PATH=C:\ffmpeg\bin\ffprobe.exe
```

**macOS/Linux:**
```bash
# Usually auto-detected if installed via package manager
# If custom installation:
FFMPEG_PATH=/usr/local/bin/ffmpeg
FFPROBE_PATH=/usr/local/bin/ffprobe
```

#### CORS Configuration

Edit `backend/config.py` to allow your frontend URL:

```python
CORS_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:3000",
    "https://yourdomain.com"
]
```

### Frontend Configuration

The frontend can be configured via environment variables or `vite.config.ts`:

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
})
```

---

## Running the Application

### Development Mode

#### Terminal 1: Backend
```bash
cd backend

# Activate virtual environment:
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Start Flask server:
python app.py

# Expected output:
# * Running on http://127.0.0.1:5000
# * Debug mode: on
```

#### Terminal 2: Frontend
```bash
cd frontend

# Install and run:
npm run dev

# Expected output:
# VITE v6.0.11  ready in 500 ms
# ➜  Local:   http://localhost:5173/
```

#### Terminal 3: MongoDB (if local)
```bash
# macOS with Homebrew:
brew services start mongodb-community

# Linux with Docker:
docker start mongodb

# Windows (if installed as service):
# Should auto-start, or run mongod from command line
```

### Access Application
Open browser: `http://localhost:5173`

---

## Docker Deployment

### Prerequisites
- Docker installed: https://docker.com/get-started
- Docker Compose: Included with Docker Desktop

### Running with Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild images
docker-compose up -d --build
```

### What Docker Starts
- **MongoDB** on port 27017
- **Backend** on port 5000
- **Frontend** on port 3000

### Accessing Docker Services
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- MongoDB: localhost:27017

### Docker Compose Structure

```yaml
version: '3.9'
services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
  
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - MONGO_URI=mongodb://mongodb:27017/rtsp_overlays
    depends_on:
      - mongodb
  
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend
```

---

## Stream Source Setup

### Option 1: Direct HLS URL (Easiest)

No setup needed! Use any public HLS stream:

```
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_4x3/bipbop_4x3_variant.m3u8
```

Enter in app and play immediately.

### Option 2: RTSP Simple Server (MediaMTX)

#### Download
```bash
# Windows: https://github.com/bluenviron/mediamtx/releases
# macOS: brew install mediamtx
# Linux: apt install mediamtx
```

#### Run Server
```bash
# Windows:
mediamtx.exe

# macOS/Linux:
mediamtx
```

#### Stream to It (Using FFmpeg)
```bash
ffmpeg -re -stream_loop -1 -i input_video.mp4 \
  -c copy -f rtsp \
  rtsp://localhost:8554/mystream
```

#### Use in App
```
rtsp://localhost:8554/mystream
```

### Option 3: OBS Studio

#### Installation
Download from: https://obsproject.com/download

#### Configuration
1. Open OBS Studio
2. Go to Settings → Stream
3. Select Service: **Custom**
4. Server: `rtsp://localhost:8554/live`
5. Stream Key: (leave empty)
6. Click **Start Streaming**

#### Use in App
```
rtsp://localhost:8554/live
```

### Option 4: IP Camera

Most IP cameras support RTSP streams directly:

```
rtsp://username:password@192.168.1.100:554/stream

# Examples:
# Hikvision: rtsp://username:password@192.168.1.100:554/Streaming/Channels/101
# Dahua: rtsp://username:password@192.168.1.100:554/cam/realmonitor?channel=1
# Reolink: rtsp://username:password@192.168.1.100:554/h264Preview_01_main
```

---

## Troubleshooting Setup

### Python Not Found
```bash
# Solution: Add Python to PATH
# Windows: During installation, check "Add Python to PATH"
# macOS/Linux: Use python3 instead of python
```

### Node Not Found
```bash
# Solution: Reinstall Node.js
# Or add to PATH manually
```

### FFmpeg Not Found
```bash
# Solution: Add FFmpeg to PATH
# Windows: Set FFMPEG_PATH in .env
# macOS/Linux: brew install ffmpeg (for macOS)
```

### MongoDB Connection Failed
```bash
# Solution: Check connection string in .env
# Verify MongoDB is running
# Check firewall settings
```

### Port Already in Use
```bash
# Windows: Find and kill process using port
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:5000 | xargs kill -9
```

### CORS Errors
```
# Solution: Check CORS_ORIGINS in backend/config.py
# Must include frontend URL (default: http://localhost:5173)
# If custom domain, add to CORS_ORIGINS list
```

### MongoDB Running Locally Issues
```bash
# Windows - Start MongoDB service:
net start MongoDB

# macOS - Start with Homebrew:
brew services start mongodb-community

# Linux - Start with systemctl:
sudo systemctl start mongod
```

---

## Performance Optimization

### Backend Optimization
```python
# In backend/app.py, enable caching:
from flask_caching import Cache

cache = Cache(app, config={'CACHE_TYPE': 'redis'})
```

### Frontend Optimization
```bash
# Build for production:
cd frontend
npm run build

# Output in dist/ folder - deploy this
```

### FFmpeg Performance
```bash
# Use hardware acceleration if available:
# NVIDIA GPU:
-c:v h264_nvenc

# Intel QuickSync:
-c:v h264_qsv

# AMD VCE:
-c:v h264_amf
```

---

## Production Deployment

### Using Gunicorn (Backend)
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Using Nginx (Frontend)
```bash
# Build frontend:
cd frontend
npm run build

# Serve dist/ folder with Nginx
```

### SSL/HTTPS
```bash
# Install certbot:
sudo apt install certbot python3-certbot-nginx

# Get certificate:
sudo certbot certonly --standalone -d yourdomain.com
```

---

## Next Steps

1. ✅ Complete this setup
2. 📖 Read [QUICK_START.md](QUICK_START.md) for 5-minute quick start
3. 🎥 Check [USER_GUIDE.md](USER_GUIDE.md) for using the application
4. 🔌 Review [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for API details
5. 🚀 Start your first livestream with overlays!

---

For issues or questions, check the troubleshooting section or create an issue on GitHub.

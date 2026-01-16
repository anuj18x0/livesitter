# 🎥 RTSP Livestream Overlay Web Application

A professional web application for playing RTSP livestreams with real-time overlay management. Built with React, Flask, and MongoDB.

## ✨ Features

### Core Features
- ✅ **RTSP Livestream Playback** - Supports RTSP URLs with automatic HLS conversion
- ✅ **Direct HLS Support** - Can also play HLS streams directly
- ✅ **Draggable Overlays** - Text and image overlays with drag-and-drop positioning
- ✅ **Resizable Overlays** - Adjust size using corner handles
- ✅ **Real-time Editing** - Live updates to overlay properties (position, size, style, content)
- ✅ **MongoDB Persistence** - All overlays saved to cloud database
- ✅ **Play/Pause/Volume Controls** - Full playback control

### Advanced Features 🚀
- ⭐ **Overlay Presets** - Professional templates (Lower Third, Watermark, Breaking News, etc.)
- ⭐ **Stream Health Monitoring** - Real-time FPS, bitrate, latency, and buffer health display
- ⭐ **Export/Import** - Save and load overlay configurations as JSON
- ⭐ **Screenshot Capture** - Capture current frame with overlays
- ⭐ **Responsive Design** - Modern glassmorphism UI with Tailwind CSS v4
- ⭐ **Production Ready** - Docker support for easy deployment

## 🏗️ Architecture

```
┌─────────────────┐
│  RTSP Source    │
│  (Camera/Stream)│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   MediaMTX      │  (Optional RTSP Server)
│   RTSP Server   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Flask Backend  │
│  + FFmpeg       │  ◄── Converts RTSP → HLS
│                 │  ◄── Serves HLS files
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  React Frontend │
│  + HLS.js       │  ◄── Plays HLS stream
│                 │  ◄── Manages overlays
└─────────────────┘
```

## � Documentation

- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Complete setup instructions for all platforms
- **[QUICK_START.md](QUICK_START.md)** - Get running in 5 minutes
- **[USER_GUIDE.md](USER_GUIDE.md)** - How to use the application
- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - API endpoints and examples

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB (local or cloud)
- FFmpeg (for RTSP conversion)

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Visit: http://localhost:5173

**First time?** See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed platform-specific instructions.

## 🐳 Docker Deployment

```bash
docker-compose up -d
```

This starts:
- MongoDB on port 27017
- Backend on port 5000
- Frontend on port 3000

## 📡 API Documentation

### Overlays API

#### Get All Overlays
```http
GET /api/overlays
```
Response:
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "type": "text",
    "content": "Hello World",
    "position": { "x": 100, "y": 100 },
    "size": { "width": 200, "height": 50 },
    "style": {
      "fontSize": 24,
      "color": "#ffffff",
      "backgroundColor": "rgba(0,0,0,0.5)",
      "opacity": 1
    },
    "created_at": "2026-01-15T12:00:00Z",
    "updated_at": "2026-01-15T12:00:00Z"
  }
]
```

#### Create Overlay
```http
POST /api/overlays
Content-Type: application/json

{
  "type": "text",
  "content": "Breaking News",
  "position": { "x": 50, "y": 50 },
  "size": { "width": 300, "height": 60 },
  "style": {
    "fontSize": 28,
    "color": "#ffffff",
    "backgroundColor": "rgba(239, 68, 68, 0.9)"
  }
}
```

#### Update Overlay
```http
PUT /api/overlays/:id
Content-Type: application/json

{
  "position": { "x": 150, "y": 200 },
  "content": "Updated Text"
}
```

#### Delete Overlay
```http
DELETE /api/overlays/:id
```

### Stream API

#### Start Stream
```http
POST /api/stream/start
Content-Type: application/json

{
  "rtsp_url": "rtsp://localhost:8554/mystream"
}
```

Response:
```json
{
  "rtsp_url": "rtsp://localhost:8554/mystream",
  "hls_url": "http://localhost:5000/static/hls/stream.m3u8",
  "is_streaming": true
}
```

#### Stop Stream
```http
POST /api/stream/stop
```

#### Get Stream Settings
```http
GET /api/stream/settings
```

#### Health Check
```http
GET /api/health
```

## 🎯 RTSP Stream Options

### Option 1: Use MediaMTX (Recommended for Testing)
1. Download [MediaMTX](https://github.com/bluenviron/mediamtx/releases)
2. Run: `mediamtx.exe`
3. Stream a video:
```bash
ffmpeg -re -stream_loop -1 -i video.mp4 -c copy -f rtsp rtsp://localhost:8554/live
```
4. Use URL: `rtsp://localhost:8554/live`

### Option 2: Direct HLS URLs
For immediate testing without RTSP:
```
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
```

### Option 3: Public RTSP Streams
```
rtsp://wowzaec2demo.streamlock.net:554/vod/mp4:BigBuckBunny_115k.mp4
```

## 🎨 Overlay Presets

The application includes professional presets:

| Preset | Type | Use Case |
|--------|------|----------|
| Lower Third | Text | Professional broadcast graphics |
| Corner Watermark | Image | Branding/logo placement |
| Breaking News | Text | Alert/news banners |
| Centered Title | Text | Stream titles/intros |
| Social Handle | Text | Social media display |
| Timer Display | Text | Countdown/time display |

## 📊 Stream Health Metrics

Real-time monitoring of:
- **FPS** (Frames Per Second)
- **Bitrate** (kbps)
- **Latency** (ms)
- **Buffer Health** (%)

Hover over the video player to view metrics.

## 💾 Export/Import

- **Export**: Save overlay configurations as JSON for backup
- **Import**: Load saved overlay configurations
- **Screenshot**: Capture current frame with overlays

## 🛠️ Technology Stack

### Frontend
- React 19 + TypeScript
- Tailwind CSS v4
- HLS.js (video playback)
- React Router
- Lucide React (icons)

### Backend
- Flask (Python)
- PyMongo (MongoDB integration)
- FFmpeg (RTSP → HLS conversion)
- Flask-CORS

### Database
- MongoDB Atlas (Cloud)

### DevOps
- Docker & Docker Compose
- GitHub Actions ready

## 📁 Project Structure

```
live-sitter-2/
├── backend/
│   ├── app.py                 # Flask application
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .env
│   └── static/
│       └── hls/              # HLS output directory
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── VideoPlayer.tsx
│   │   │   ├── DraggableOverlay.tsx
│   │   │   ├── OverlayPanel.tsx
│   │   │   ├── PresetsModal.tsx
│   │   │   ├── StreamHealth.tsx
│   │   │   └── ExportControls.tsx
│   │   ├── hooks/
│   │   │   ├── useOverlays.ts
│   │   │   └── useStreamSettings.ts
│   │   ├── services/
│   │   │   └── api.ts
│   │   └── types/
│   │       ├── overlay.ts
│   │       └── presets.ts
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 🎓 Key Features Explained

### Debounced Updates
Overlay position/size updates are debounced (300ms) to reduce API calls during drag/resize operations while maintaining smooth UI.

### HLS.js Integration
Automatic fallback between native HLS support (Safari) and HLS.js (Chrome/Firefox) for broad compatibility.

### Glassmorphism UI
Modern frosted glass effect using Tailwind CSS with backdrop blur and transparency.

### Real-time Collaboration Ready
Architecture supports WebSocket integration for multi-user editing (future enhancement).

## 🚀 Performance Optimizations

- Lazy loading of video segments
- Efficient MongoDB indexing
- Optimized FFmpeg parameters for low latency
- React memoization for overlay rendering
- Compressed HLS segments

## 📝 Environment Variables

### Backend (.env)
```env
MONGO_URI=mongodb://localhost:27017/livestream_overlay
FLASK_ENV=development
FLASK_DEBUG=1
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🔒 Security Considerations

- CORS properly configured
- Input validation on all endpoints
- MongoDB connection string in environment variables
- Rate limiting ready (add middleware)

## 🐛 Troubleshooting

### RTSP Stream Not Working
1. Check FFmpeg installation: `ffmpeg -version`
2. Verify RTSP URL is accessible
3. Check backend logs for FFmpeg errors
4. Try direct HLS URL first to isolate issue

### Overlays Not Saving
1. Verify MongoDB connection
2. Check browser console for API errors
3. Ensure backend is running on port 5000

### Video Not Playing
1. Check HLS URL is being generated
2. Verify browser supports HLS.js
3. Check network tab for 404 errors on .m3u8/.ts files

## 📄 License

MIT License - feel free to use for your projects!

## 👨‍💻 Author

Built as an assignment demonstration for RTSP livestream overlay management.

## 🌟 Future Enhancements

- [ ] WebSocket for real-time collaboration
- [ ] Recording with burned-in overlays
- [ ] Overlay animations (fade, slide, bounce)
- [ ] Multiple stream sources
- [ ] User authentication & roles
- [ ] Analytics dashboard
- [ ] Mobile app

---

**Note**: This application demonstrates enterprise-grade features including Docker deployment, API documentation, health monitoring, and professional UI/UX design.

# RTSP Livestream Overlay Application

## Setup RTSP Stream for Testing

### Option 1: Use RTSP Simple Server (Recommended)

1. Download RTSP Simple Server:
   ```
   https://github.com/bluenviron/mediamtx/releases
   ```

2. Run it:
   ```
   mediamtx.exe
   ```

3. Stream a video file to it using FFmpeg:
   ```bash
   ffmpeg -re -stream_loop -1 -i your_video.mp4 -c copy -f rtsp rtsp://localhost:8554/mystream
   ```

4. Use this URL in the app:
   ```
   rtsp://localhost:8554/mystream
   ```

### Option 2: Use OBS Studio

1. Install OBS Studio
2. Go to Settings → Stream
3. Select "Custom" service
4. Server: `rtsp://localhost:8554/live`
5. Start Streaming
6. Use URL: `rtsp://localhost:8554/live`

### Option 3: Direct HLS URLs (Works immediately)

If RTSP conversion is problematic, use direct HLS URLs:
- `https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8`
- `https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_4x3/bipbop_4x3_variant.m3u8`

## Running the Application

### Backend
```bash
cd backend
python app.py
```

### Frontend
```bash
cd frontend
npm run dev
```

## Features
- RTSP/HLS livestream playback
- Draggable text and image overlays
- Real-time overlay editing
- MongoDB persistence
- Full CRUD API

## API Endpoints

### Overlays
- `GET /api/overlays` - Get all overlays
- `POST /api/overlays` - Create overlay
- `PUT /api/overlays/:id` - Update overlay
- `DELETE /api/overlays/:id` - Delete overlay

### Stream
- `POST /api/stream/start` - Start stream
- `POST /api/stream/stop` - Stop stream
- `GET /api/stream/settings` - Get stream settings

# API Documentation - RTSP Livestream Overlay Application

## Base URL
```
http://localhost:5000
```

---

## Stream Management Endpoints

### 1. Get Stream Status
Returns the current stream status and URLs.

**Request:**
```http
GET /api/stream/status
```

**Response:**
```json
{
  "rtsp_url": "rtsp://localhost:8554/mystream",
  "hls_url": "http://localhost:5000/static/hls/stream.m3u8",
  "is_streaming": true
}
```

**Status Codes:**
- `200` - Success

---

### 2. Start Stream
Starts streaming from an RTSP URL, local file, or direct HLS URL.

**Request:**
```http
POST /api/stream/start
Content-Type: application/json

{
  "rtsp_url": "rtsp://localhost:8554/mystream"
}
```

**Alternative Methods:**

Direct HLS URL (no conversion needed):
```json
{
  "url": "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"
}
```

Local file path:
```json
{
  "filepath": "/path/to/video.mp4"
}
```

**Response:**
```json
{
  "rtsp_url": "rtsp://localhost:8554/mystream",
  "hls_url": "http://localhost:5000/static/hls/stream.m3u8?t=1234567890",
  "is_streaming": true
}
```

**Status Codes:**
- `200` - Stream started successfully
- `400` - Invalid URL format or missing source
- `500` - FFmpeg not installed or conversion failed

---

### 3. Stop Stream
Stops the current stream.

**Request:**
```http
POST /api/stream/stop
```

**Response:**
```json
{
  "message": "Stream stopped successfully"
}
```

**Status Codes:**
- `200` - Stream stopped successfully

---

### 4. Upload Video File
Uploads a local video file to be streamed.

**Request:**
```http
POST /api/stream/upload
Content-Type: multipart/form-data

[Binary video data]
```

**Response:**
```json
{
  "success": true,
  "filepath": "/app/static/uploads/12345_myvideo.mp4",
  "filename": "12345_myvideo.mp4"
}
```

**Status Codes:**
- `200` - File uploaded successfully
- `400` - No file provided or empty filename
- `500` - Server error

---

## Overlay Management Endpoints

### 1. Get All Overlays
Retrieves all overlays for a specific stream or all streams.

**Request:**
```http
GET /api/overlays?stream_url=rtsp://localhost:8554/mystream
```

**Query Parameters:**
- `stream_url` (optional) - Filter overlays by stream URL

**Response:**
```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "type": "text",
    "content": "LIVE",
    "stream_url": "rtsp://localhost:8554/mystream",
    "position": { "x": 50, "y": 50 },
    "size": { "width": 200, "height": 50 },
    "style": {
      "fontSize": 32,
      "color": "#FF0000",
      "fontWeight": "bold"
    },
    "created_at": "2024-01-16T10:30:00Z",
    "updated_at": "2024-01-16T10:30:00Z"
  }
]
```

**Status Codes:**
- `200` - Success

---

### 2. Get Single Overlay
Retrieves a specific overlay by ID.

**Request:**
```http
GET /api/overlays/507f1f77bcf86cd799439011
```

**Response:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "type": "text",
  "content": "LIVE",
  "stream_url": "rtsp://localhost:8554/mystream",
  "position": { "x": 50, "y": 50 },
  "size": { "width": 200, "height": 50 },
  "style": {
    "fontSize": 32,
    "color": "#FF0000",
    "fontWeight": "bold"
  },
  "created_at": "2024-01-16T10:30:00Z",
  "updated_at": "2024-01-16T10:30:00Z"
}
```

**Status Codes:**
- `200` - Success
- `404` - Overlay not found
- `400` - Invalid overlay ID format

---

### 3. Create Overlay
Creates a new overlay for a specific stream.

**Request:**
```http
POST /api/overlays
Content-Type: application/json

{
  "type": "text",
  "content": "LIVE",
  "stream_url": "rtsp://localhost:8554/mystream",
  "position": { "x": 50, "y": 50 },
  "size": { "width": 200, "height": 50 },
  "style": {
    "fontSize": 32,
    "color": "#FF0000",
    "fontWeight": "bold",
    "fontFamily": "Arial",
    "textShadow": "2px 2px 4px rgba(0,0,0,0.5)"
  }
}
```

**Required Fields:**
- `type` - "text" or "image"
- `content` - Text content or image URL
- `stream_url` - The stream URL this overlay belongs to

**Optional Fields:**
- `position` - Object with `x` and `y` coordinates (default: `{x: 50, y: 50}`)
- `size` - Object with `width` and `height` (default: `{width: 200, height: 50}`)
- `style` - CSS style properties object

**Response:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "type": "text",
  "content": "LIVE",
  "stream_url": "rtsp://localhost:8554/mystream",
  "position": { "x": 50, "y": 50 },
  "size": { "width": 200, "height": 50 },
  "style": {
    "fontSize": 32,
    "color": "#FF0000",
    "fontWeight": "bold"
  },
  "created_at": "2024-01-16T10:30:00Z",
  "updated_at": "2024-01-16T10:30:00Z"
}
```

**Status Codes:**
- `201` - Overlay created successfully
- `400` - Invalid type or missing required fields

---

### 4. Update Overlay
Updates an existing overlay's properties.

**Request:**
```http
PUT /api/overlays/507f1f77bcf86cd799439011
Content-Type: application/json

{
  "content": "RECORDING",
  "position": { "x": 100, "y": 100 },
  "style": {
    "color": "#00FF00"
  }
}
```

**Updateable Fields:**
- `type` - "text" or "image"
- `content` - Text content or image URL
- `position` - New position coordinates
- `size` - New dimensions
- `style` - Updated style properties

**Response:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "type": "text",
  "content": "RECORDING",
  "stream_url": "rtsp://localhost:8554/mystream",
  "position": { "x": 100, "y": 100 },
  "size": { "width": 200, "height": 50 },
  "style": {
    "fontSize": 32,
    "color": "#00FF00",
    "fontWeight": "bold"
  },
  "created_at": "2024-01-16T10:30:00Z",
  "updated_at": "2024-01-16T10:35:00Z"
}
```

**Status Codes:**
- `200` - Overlay updated successfully
- `404` - Overlay not found
- `400` - Invalid overlay ID or data format

---

### 5. Delete Overlay
Deletes a specific overlay.

**Request:**
```http
DELETE /api/overlays/507f1f77bcf86cd799439011
```

**Response:**
```json
{
  "message": "Overlay deleted successfully"
}
```

**Status Codes:**
- `200` - Overlay deleted successfully
- `404` - Overlay not found
- `400` - Invalid overlay ID format

---

## Health/Status Endpoints

### Stream Health
Returns real-time stream health metrics.

**Request:**
```http
GET /api/health
```

**Response:**
```json
{
  "status": "healthy",
  "fps": 29.97,
  "bitrate": "2500k",
  "latency": 150,
  "buffer_health": 85
}
```

---

## Error Handling

All endpoints return errors in the following format:

```json
{
  "error": "Error message describing what went wrong"
}
```

**Common Error Codes:**
- `400` - Bad Request (invalid parameters or data format)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

---

## Example Workflows

### Workflow 1: Complete Stream with Overlay

1. **Start a stream:**
```bash
curl -X POST http://localhost:5000/api/stream/start \
  -H "Content-Type: application/json" \
  -d '{"rtsp_url": "rtsp://localhost:8554/mystream"}'
```

2. **Create an overlay:**
```bash
curl -X POST http://localhost:5000/api/overlays \
  -H "Content-Type: application/json" \
  -d '{
    "type": "text",
    "content": "LIVE",
    "stream_url": "rtsp://localhost:8554/mystream",
    "position": {"x": 50, "y": 50},
    "size": {"width": 200, "height": 50},
    "style": {"fontSize": 32, "color": "#FF0000"}
  }'
```

3. **Update the overlay:**
```bash
curl -X PUT http://localhost:5000/api/overlays/[OVERLAY_ID] \
  -H "Content-Type: application/json" \
  -d '{"content": "REC", "position": {"x": 100, "y": 100}}'
```

4. **Delete the overlay:**
```bash
curl -X DELETE http://localhost:5000/api/overlays/[OVERLAY_ID]
```

5. **Stop the stream:**
```bash
curl -X POST http://localhost:5000/api/stream/stop
```

---

## Database Schema

### Overlay Document (MongoDB)

```javascript
{
  _id: ObjectId,
  type: String,           // "text" or "image"
  content: String,        // Text content or image URL
  stream_url: String,     // Associated stream URL
  position: {
    x: Number,           // X coordinate in pixels
    y: Number            // Y coordinate in pixels
  },
  size: {
    width: Number,       // Width in pixels
    height: Number       // Height in pixels
  },
  style: {
    fontSize: Number,
    color: String,
    fontWeight: String,
    fontFamily: String,
    textShadow: String,
    opacity: Number
  },
  created_at: Date,
  updated_at: Date
}
```

---

## Rate Limiting
Currently no rate limiting is implemented. Production deployments should add rate limiting middleware.

## Authentication
Currently no authentication is required. Production deployments should add authentication/authorization.

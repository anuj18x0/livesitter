# User Guide - RTSP Livestream Overlay Application

## Table of Contents
1. [Getting Started](#getting-started)
2. [Setting Up Your Stream](#setting-up-your-stream)
3. [Managing Overlays](#managing-overlays)
4. [Using Presets](#using-presets)
5. [Stream Health Monitoring](#stream-health-monitoring)
6. [Advanced Features](#advanced-features)
7. [Troubleshooting](#troubleshooting)

---

## Getting Started

### Accessing the Application

1. Open your web browser
2. Navigate to: `http://localhost:5173`
3. You should see the main interface with:
   - Video player on the left
   - Overlay panel on the right
   - Control options at the top

---

## Setting Up Your Stream

### Step 1: Choose Your Stream Source

The application supports three types of stream sources:

#### Option A: Direct HLS URL (Easiest - No Setup Required)
```
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
```

- No additional software needed
- Works immediately
- Great for testing

#### Option B: RTSP Stream
Requires an RTSP source like:
- IP camera
- RTSP Simple Server (MediaMTX)
- OBS Studio with RTSP output

Example RTSP URL:
```
rtsp://localhost:8554/mystream
```

#### Option C: Local Video File
- Upload a video file from your computer
- The application will stream it as if it were a live stream
- Great for demos and testing overlays

### Step 2: Enter Stream URL

1. Look for the **Stream URL Input** box at the top
2. Enter your stream URL:
   - HLS: `https://...../stream.m3u8`
   - RTSP: `rtsp://localhost:8554/mystream`
   - Local file path: Click **Upload Video** to select a file

3. Click **Play** or **Start Stream** button

### Step 3: Verify Stream is Playing

Once started, you should see:
- ✅ Video content in the player
- ✅ Real-time stream health metrics displayed
- ✅ Overlay panel becomes active

**If stream doesn't play:**
- Check the URL is correct
- Verify the stream source is running and accessible
- Check browser console for errors (F12 → Console tab)

---

## Managing Overlays

### Creating Overlays

#### Text Overlay

1. Click **"Add Text Overlay"** button
2. In the new overlay, enter:
   - **Text**: The text to display (e.g., "LIVE", "REC", "BREAKING NEWS")
   - **Font Size**: 12-72px
   - **Color**: Click the color picker to choose
   - **Font Weight**: Normal, Bold, etc.

3. Position and Size:
   - Drag the overlay on the video to reposition
   - Drag corner handles to resize

#### Image Overlay

1. Click **"Add Image Overlay"** button
2. Enter the **Image URL** (must be publicly accessible)
3. Position and resize as needed

### Editing Overlays

#### Live Editing
All changes are reflected in real-time on the video:

1. **Drag to Move**: Click and drag overlay to new position
2. **Resize**: Drag corner handles to adjust size
3. **Edit Text**: Update text content in the panel
4. **Change Style**: Modify color, font size, effects from properties

#### Position

- **X**: Horizontal position (0 = left, 100 = right)
- **Y**: Vertical position (0 = top, 100 = bottom)
- **Unit**: Percentages (responsive) or pixels

#### Size

- **Width**: Overlay width in pixels
- **Height**: Overlay height in pixels

### Deleting Overlays

1. Click the **X** or **Delete** button next to the overlay name
2. Overlay is immediately removed from stream

### Organizing Multiple Overlays

When you have multiple overlays:

1. Use **z-index** to control stacking order
2. Use **opacity** to make overlays semi-transparent
3. Use **blend mode** for creative effects

---

## Using Presets

Presets are pre-configured overlay templates for common use cases.

### Available Presets

1. **Lower Third**
   - Black bar at bottom
   - Professional news broadcast style
   - Great for names and titles

2. **Watermark**
   - Transparent logo
   - Usually positioned at corner
   - Protects your content branding

3. **Breaking News**
   - Red banner at top
   - High-contrast text
   - Grabs viewer attention

4. **Live Indicator**
   - Simple "LIVE" badge
   - Usually top-left corner
   - Essential for streams

5. **Custom Presets**
   - Create and save your own presets
   - Save current overlay setup
   - Quickly apply to other streams

### Using a Preset

1. Click **"Presets"** button
2. Select desired preset from the modal
3. Presets are instantly applied as overlays
4. Customize as needed

### Saving Custom Preset

1. Set up your overlays as desired
2. Click **"Save as Preset"** button
3. Enter a name (e.g., "My Brand Overlay")
4. Click Save
5. Preset appears in your presets list for future use

---

## Stream Health Monitoring

### Understanding Health Metrics

The **Stream Health Panel** shows real-time performance metrics:

#### FPS (Frames Per Second)
- **Good**: 24+ fps
- **Warning**: 15-24 fps (some jitter)
- **Poor**: <15 fps (noticeable lag)
- Standard: 29.97 fps or 30 fps

#### Bitrate
- **Good**: 2000+ kbps
- **Warning**: 1000-2000 kbps (compressed quality)
- **Poor**: <1000 kbps (very compressed)
- Higher = better quality (but more bandwidth)

#### Latency (Delay)
- **Good**: <2000ms (2 seconds)
- **Warning**: 2-5 seconds
- **Poor**: >5 seconds
- Lower is better for live interaction

#### Buffer Health
- **Good**: 70-100% (stable playback)
- **Warning**: 30-70% (some buffering)
- **Poor**: <30% (frequent stops)
- Indicates playback stability

### Interpreting the Gauge

Color coding:
- 🟢 **Green**: Healthy (90-100%)
- 🟡 **Yellow**: Degraded (50-90%)
- 🔴 **Red**: Poor (<50%)

---

## Advanced Features

### Export/Import Overlays

#### Export Configuration

1. Click **"Export"** button in the control panel
2. Browser downloads a JSON file with all overlays
3. Share or backup your overlay configuration

**JSON Format:**
```json
{
  "version": "1.0",
  "overlays": [
    {
      "type": "text",
      "content": "LIVE",
      "position": {"x": 50, "y": 50},
      "style": {"fontSize": 32, "color": "#FF0000"}
    }
  ]
}
```

#### Import Configuration

1. Click **"Import"** button
2. Select a previously exported JSON file
3. All overlays from the file are restored

### Screenshot Capture

1. Click **"Screenshot"** button
2. Current video frame with overlays is captured
3. Image downloads to your computer
4. Perfect for social media or records

### Responsive Design

The application is fully responsive:
- **Desktop**: Full-featured interface
- **Tablet**: Overlay panel can be minimized
- **Mobile**: Optimized controls and touch gestures

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Space` | Play/Pause video |
| `M` | Mute/Unmute audio |
| `F` | Fullscreen video |
| `Esc` | Exit fullscreen |
| `↑` | Volume up |
| `↓` | Volume down |

---

## Troubleshooting

### Stream Won't Play

**Problem**: Stream URL entered but video won't display

**Solutions**:
1. Verify URL format is correct:
   - RTSP: `rtsp://...`
   - HLS: `https://...../file.m3u8`
   - HTTP: `http://...`

2. Check stream source is running:
   - For RTSP: Start your RTSP server or camera
   - For HLS: Verify the URL works in browser
   - For local file: Ensure file exists and is supported

3. Check browser console for errors:
   - Press `F12` to open Developer Tools
   - Click **Console** tab
   - Look for red error messages

4. Try a test HLS URL first:
   ```
   https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
   ```

### Overlays Not Showing

**Problem**: Overlay created but not visible on video

**Solutions**:
1. Check overlay is not outside video area
   - Position X and Y should be 0-100 (percentage)

2. Check opacity and color:
   - Opacity should be >0 (not invisible)
   - Color might be same as background (use color picker)

3. Check z-index:
   - Make sure overlay is not behind other elements

4. Refresh page:
   - Sometimes UI gets out of sync
   - Press `F5` or `Ctrl+R` to reload

### Video Stuttering/Buffering

**Problem**: Video freezes, buffers frequently

**Solutions**:
1. Check Stream Health:
   - Look at buffer health gauge
   - If red, your network can't keep up

2. Reduce video quality:
   - Some cameras have quality settings
   - Reduce bitrate if possible

3. Check internet connection:
   - Run a speed test
   - Make sure other apps aren't consuming bandwidth

4. Move closer to router:
   - WiFi might be too weak
   - Try wired connection if possible

5. Restart stream:
   - Stop and start the stream again
   - This reconnects to the source

### Overlay Text Appears Cut Off

**Problem**: Text in overlay is not fully visible

**Solutions**:
1. Increase overlay width/height:
   - Drag corner handles to make bigger

2. Reduce font size:
   - Text might be too large for space

3. Move overlay:
   - Drag away from edge of video

4. Use text wrapping:
   - Check if multiline text is enabled

### Upload Video Not Working

**Problem**: Can't upload local video file

**Solutions**:
1. Check file format:
   - Supported: MP4, WebM, Ogg
   - Check file extension

2. Check file size:
   - Large files may fail
   - Maximum is usually 2GB

3. Check file path:
   - File must exist in that location
   - Use full absolute path

4. Check permissions:
   - Application might not have read access
   - Try different file location

### Performance Issues

**Problem**: Application is slow, laggy, or uses lots of memory

**Solutions**:
1. Close other browser tabs:
   - Each tab uses memory
   - Especially video/streaming sites

2. Reduce number of overlays:
   - Each overlay adds CPU load
   - Delete unused overlays

3. Lower video resolution:
   - Check if your source supports resolution selection
   - Lower resolution = less CPU needed

4. Restart browser/application:
   - Memory leaks sometimes occur
   - Full restart clears everything

### No Sound

**Problem**: Video plays but no audio

**Solutions**:
1. Check volume:
   - Click **Volume** slider
   - Check it's not at 0

2. Check mute button:
   - Unmute with **M** key
   - Or click mute icon

3. Check browser audio:
   - Make sure browser audio isn't muted
   - Check OS sound settings

4. Check stream source:
   - Source might not have audio
   - Some test streams are video-only

### Saved Overlays Not Loading

**Problem**: Overlays disappear after refresh

**Solutions**:
1. **If using MongoDB**: Database might be down
   - Check MongoDB is running
   - Verify connection string in `.env`

2. **If using in-memory storage**: Expected behavior
   - In-memory storage doesn't persist
   - Overlays are lost on refresh
   - Export overlays to JSON for backup

3. Export before closing:
   - Click **Export** to save configuration
   - Import when you return

---

## Getting Help

### Resources
- Check [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for technical details
- Review [QUICK_START.md](QUICK_START.md) for setup help
- Check GitHub issues for known problems

### Reporting Issues
1. Take a screenshot of the problem
2. Open browser console (F12)
3. Copy error messages
4. Create a GitHub issue with:
   - Description of problem
   - Steps to reproduce
   - Error messages
   - Your setup (RTSP server, camera, etc.)

---

## Tips & Best Practices

### Streaming Best Practices
1. **Test before going live**: Test overlays with test stream first
2. **Check network**: Ensure stable connection
3. **Monitor health**: Keep eye on stream health metrics
4. **Have backup**: Save overlay configurations as JSON

### Overlay Best Practices
1. **Keep it simple**: Too many overlays distract viewers
2. **High contrast**: Use colors that stand out
3. **Test positioning**: Make sure overlays don't cover important content
4. **Use presets**: Start with presets and customize

### Performance Best Practices
1. **Limit overlays**: Use only what you need
2. **Close unused tabs**: Reduces memory usage
3. **Use smaller images**: Optimize image file sizes
4. **Monitor metrics**: Keep eye on stream health

---

## Keyboard Navigation

The application supports keyboard navigation for accessibility:
- **Tab**: Move between controls
- **Enter**: Activate buttons
- **Arrow Keys**: Adjust values in sliders
- **Esc**: Close modals/dialogs

---

Enjoy using the RTSP Livestream Overlay Application! 🎥

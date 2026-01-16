# ⚡ Quick Start Guide - Get Running in 5 Minutes

## Prerequisites

- **Node.js** (v18+): https://nodejs.org
- **Python** (3.8+): https://python.org
- **MongoDB** (local or Atlas): https://mongodb.com/atlas
- **FFmpeg**: https://ffmpeg.org/download.html

### Verify Installation
```bash
node --version   # Should be v18+
python --version # Should be 3.8+
ffmpeg -version  # Should show FFmpeg version
```

---

## Step 1: Backend Setup (2 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env  # Windows
# OR
cp .env.example .env    # Mac/Linux

# Edit .env with your MongoDB URI
notepad .env  # Windows
# OR
nano .env     # Mac/Linux
```

**Example .env:**
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/rtsp_overlays?retryWrites=true&w=majority
```

**Don't have MongoDB?** Get free cluster at https://mongodb.com/cloud/atlas

```bash
# Start backend server
python app.py
```

**Expected Output:**
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

✅ Backend running on http://localhost:5000

---

## Step 2: Frontend Setup (2 minutes)

**Open new terminal:**

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Expected Output:**
```
VITE v6.0.11  ready in 500 ms

➜  Local:   http://localhost:5173/
```

✅ Frontend running on http://localhost:5173

---

## Step 3: Test Stream (1 minute)

### Option A: Direct HLS (Easiest - No Setup)

1. Open http://localhost:5173
2. Paste this URL: `https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8`
3. Click "Start Stream"
4. **Should work immediately!** ✅

### Option B: Local RTSP (Best Quality)

**Setup MediaMTX:**
```bash
# Download from: https://github.com/bluenviron/mediamtx/releases
# Windows: mediamtx.exe
# Mac: ./mediamtx

# Run in new terminal:
mediamtx.exe  # Windows
./mediamtx    # Mac/Linux
```

**Stream test video:**
```bash
# New terminal:
ffmpeg -re -f lavfi -i testsrc=size=1280x720:rate=30 -f lavfi -i sine=frequency=1000 -c:v libx264 -preset ultrafast -c:a aac -f rtsp rtsp://localhost:8554/demo
```

**Use in app:**
1. Open http://localhost:5173
2. Paste: `rtsp://localhost:8554/demo`
3. Click "Start Stream"
4. Wait 5-10 seconds for conversion

✅ Stream playing!

---

## Step 4: Add Overlays (30 seconds)

1. **Click "Add Text Overlay"**
   - Type: "Breaking News"
   - Change color to red
   - Increase font size to 48px

2. **Drag overlay** to bottom of video

3. **Click "Presets"**
   - Try "Professional Lower Third"
   - Apply preset

4. **Click "Export Config"**
   - Download JSON
   - Shows overlay configuration

✅ All features working!

---

## 🚨 Troubleshooting

### Backend won't start

**Problem:** `ModuleNotFoundError: No module named 'flask'`
```bash
# Activate virtual environment first:
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Then install:
pip install -r requirements.txt
```

**Problem:** `pymongo.errors.ConfigurationError`
```bash
# Check .env file exists:
dir .env  # Windows
ls .env   # Mac/Linux

# Verify MONGO_URI is set correctly
# Get free cluster: https://mongodb.com/cloud/atlas
```

**Problem:** `FFmpeg not found`
```bash
# Install FFmpeg:
# Windows: Download from https://ffmpeg.org and add to PATH
# Mac: brew install ffmpeg
# Linux: sudo apt install ffmpeg
```

---

### Frontend won't start

**Problem:** `Error: Cannot find module 'vite'`
```bash
# Delete node_modules and reinstall:
rm -rf node_modules package-lock.json
npm install
```

**Problem:** `EADDRINUSE: address already in use`
```bash
# Port 5173 is busy, kill the process:
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F
# Mac/Linux:
lsof -ti:5173 | xargs kill -9
```

---

### Stream won't play

**Problem:** RTSP URL timeout
```bash
# Solution 1: Use direct HLS instead
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8

# Solution 2: Check FFmpeg is running
ps aux | grep ffmpeg  # Mac/Linux
tasklist | findstr ffmpeg  # Windows

# Solution 3: Check backend logs
# Look for FFmpeg errors in terminal
```

**Problem:** "Stream failed to start"
```bash
# Check backend is running:
curl http://localhost:5000/api/overlays

# Check CORS:
# Open browser DevTools (F12)
# Check Console for CORS errors
```

---

## 🎯 Quick Test Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] Stream plays (HLS or RTSP)
- [ ] Can add text overlay
- [ ] Can drag overlay
- [ ] Can resize overlay
- [ ] Can delete overlay
- [ ] Presets modal opens
- [ ] Can apply preset
- [ ] Export downloads JSON
- [ ] Stream health shows metrics

**All checked?** ✅ You're ready to demo!

---

## 📚 Next Steps

### Learn the Code
- Read [README.md](README.md) for architecture
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for Docker setup
- Review [TESTING.md](TESTING.md) for test cases
- Study [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for presentation

### Docker Setup (Production)
```bash
# Build and run all services:
docker-compose up -d

# Access at http://localhost

# View logs:
docker-compose logs -f

# Stop:
docker-compose down
```

### Customize
- Change colors in `frontend/src/App.css`
- Add preset templates in `frontend/src/types/presets.ts`
- Modify API in `backend/app.py`
- Update MongoDB schema as needed

---

## 🆘 Still Having Issues?

### Check These First:
1. **Python virtual environment activated?**
   - Look for `(venv)` in terminal prompt
   
2. **All dependencies installed?**
   ```bash
   # Backend:
   pip list
   # Should show flask, pymongo, flask-cors
   
   # Frontend:
   npm list --depth=0
   # Should show react, vite, hls.js
   ```

3. **Environment variables set?**
   ```bash
   # Backend .env file exists and has MONGO_URI?
   cat backend/.env
   ```

4. **Ports not blocked?**
   ```bash
   # Check if ports are free:
   # Windows:
   netstat -an | findstr :5000
   netstat -an | findstr :5173
   # Mac/Linux:
   lsof -i :5000
   lsof -i :5173
   ```

### Get Help:
- **Documentation:** Check README.md, DEPLOYMENT.md, TESTING.md
- **Logs:** Check backend terminal for error messages
- **Browser Console:** F12 → Console tab for frontend errors
- **Network Tab:** F12 → Network tab for API calls

---

## 🎉 Success!

You should now have:
- ✅ Backend running on http://localhost:5000
- ✅ Frontend running on http://localhost:5173
- ✅ Stream playing with overlays
- ✅ All features functional

**Ready to impress recruiters!** 🚀

---

## 🔥 Pro Tips

### For Demos:
1. **Use HLS URL first** - Starts immediately
2. **Have 2-3 preset overlays ready** - Shows preparation
3. **Open DevTools Network tab** - Shows API calls
4. **Explain as you demo** - Show technical knowledge

### For Development:
1. **Use VSCode** - Best TypeScript support
2. **Install Prettier** - Auto-format code
3. **Use React DevTools** - Debug components
4. **Check browser console** - Catch errors early

### For Performance:
1. **Close other apps** - Free up RAM
2. **Use Chrome** - Best performance
3. **Disable extensions** - Reduce conflicts
4. **Clear browser cache** - Fresh start

---

**Time to launch:** ~5 minutes
**Time to first overlay:** ~6 minutes
**Ready to demo:** ✅ NOW!

Let's go! 🎬✨

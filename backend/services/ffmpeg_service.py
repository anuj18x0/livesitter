import subprocess
import os
import signal
import threading
import time
from config import HLS_OUTPUT_DIR

# Stream state
stream_process = None
stream_lock = threading.Lock()
current_stream = {
    "rtsp_url": None,
    "hls_url": None,
    "is_streaming": False
}

def get_stream_status():
    """Get current stream status"""
    return current_stream.copy()

def stop_stream():
    """Stop the FFmpeg stream process"""
    global stream_process, current_stream
    
    with stream_lock:
        if stream_process:
            try:
                # Terminate the process
                if os.name == 'nt':  # Windows
                    stream_process.terminate()
                else:
                    os.killpg(os.getpgid(stream_process.pid), signal.SIGTERM)
                stream_process.wait(timeout=5)
            except Exception as e:
                print(f"Error stopping stream: {e}")
                try:
                    stream_process.kill()
                except:
                    pass
            finally:
                stream_process = None
        
        current_stream["is_streaming"] = False
        current_stream["hls_url"] = None
        
        # Aggressively clean up HLS files - try multiple times
        if os.path.exists(HLS_OUTPUT_DIR):
            for attempt in range(5):  # Increased attempts from 3 to 5
                try:
                    for file in os.listdir(HLS_OUTPUT_DIR):
                        file_path = os.path.join(HLS_OUTPUT_DIR, file)
                        try:
                            if os.path.isfile(file_path):
                                os.remove(file_path)
                                print(f"Removed: {file}")
                        except Exception as e:
                            print(f"Could not remove {file}: {e}")
                    
                    # Check if folder is now empty
                    remaining = os.listdir(HLS_OUTPUT_DIR)
                    if not remaining:
                        print("✓ HLS folder cleaned successfully")
                        break
                    else:
                        print(f"⚠ {len(remaining)} files still in HLS folder, retrying... (attempt {attempt + 1}/5)")
                        time.sleep(0.3)  # Increased delay from 0.2 to 0.3
                except Exception as e:
                    print(f"Error cleaning HLS folder: {e}")
                    time.sleep(0.3)
        
        print("Stream stopped and cleaned up")

def start_stream(source_url):
    """Start FFmpeg process to convert RTSP/local video to HLS"""
    global stream_process, current_stream
    
    print("\n" + "="*60)
    print("🎬 Starting new stream")
    print("="*60)
    
    # Stop any existing stream
    stop_stream()
    
    # Additional cleanup pass - ensure HLS folder is completely empty
    print("Performing additional HLS folder cleanup...")
    if os.path.exists(HLS_OUTPUT_DIR):
        for attempt in range(5):
            try:
                remaining_files = os.listdir(HLS_OUTPUT_DIR)
                if not remaining_files:
                    print("✓ HLS folder is clean")
                    break
                
                for file in remaining_files:
                    file_path = os.path.join(HLS_OUTPUT_DIR, file)
                    try:
                        if os.path.isfile(file_path):
                            os.remove(file_path)
                            print(f"  Cleaned: {file}")
                    except Exception as e:
                        print(f"  Warning: Could not remove {file}: {e}")
                
                if attempt < 4:
                    time.sleep(0.2)
            except Exception as e:
                print(f"  Error during cleanup: {e}")
    
    # Small delay to ensure clean shutdown
    time.sleep(0.5)
    
    hls_output = os.path.join(HLS_OUTPUT_DIR, "stream.m3u8")
    
    # Check if source is a local file path
    is_local_file = os.path.isfile(source_url)
    
    # FFmpeg command to convert RTSP or local video to HLS
    if is_local_file:
        # Local video file - simpler command
        ffmpeg_cmd = [
            "ffmpeg",
            "-re",  # Read input at native frame rate
            "-stream_loop", "-1",  # Loop infinitely
            "-i", source_url,
            "-c:v", "libx264",  # Re-encode video
            "-preset", "ultrafast",
            "-tune", "zerolatency",
            "-c:a", "aac",
            "-b:a", "128k",
            "-f", "hls",
            "-hls_time", "1",  # 1 second segments
            "-hls_list_size", "3",
            "-hls_flags", "delete_segments+append_list",
            "-hls_segment_filename", os.path.join(HLS_OUTPUT_DIR, "segment_%03d.ts"),
            "-loglevel", "info",
            hls_output
        ]
    else:
        # RTSP stream or URL
        ffmpeg_cmd = [
            "ffmpeg",
            "-re",
            "-stream_loop", "-1",
            "-rtsp_transport", "tcp",
            "-i", source_url,
            "-c:v", "libx264",
            "-preset", "ultrafast",
            "-tune", "zerolatency",
            "-c:a", "aac",
            "-b:a", "128k",
            "-f", "hls",
            "-hls_time", "1",
            "-hls_list_size", "3",
            "-hls_flags", "delete_segments+append_list",
            "-hls_segment_filename", os.path.join(HLS_OUTPUT_DIR, "segment_%03d.ts"),
            "-loglevel", "info",
            hls_output
        ]
    
    print(f"Starting FFmpeg for {'local video' if is_local_file else 'RTSP stream'}: {source_url}")
    print(f"Command: {' '.join(ffmpeg_cmd)}")
    
    with stream_lock:
        try:
            # Start FFmpeg process
            if os.name == 'nt':  # Windows
                stream_process = subprocess.Popen(
                    ffmpeg_cmd,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    creationflags=subprocess.CREATE_NEW_PROCESS_GROUP
                )
            else:
                stream_process = subprocess.Popen(
                    ffmpeg_cmd,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    preexec_fn=os.setsid
                )
            
            print(f"✓ FFmpeg process started (PID: {stream_process.pid})")
            
            current_stream["rtsp_url"] = source_url
            current_stream["hls_url"] = f"http://localhost:5000/static/hls/stream.m3u8"
            current_stream["is_streaming"] = True
            
            # Start a thread to monitor FFmpeg output
            def monitor_ffmpeg():
                if stream_process:
                    for line in iter(stream_process.stderr.readline, b''):
                        if line:
                            print(f"FFmpeg: {line.decode().strip()}")
            
            threading.Thread(target=monitor_ffmpeg, daemon=True).start()
            
            # Wait for HLS files to be created (max 30 seconds)
            print("Waiting for HLS stream to initialize...")
            for i in range(60):  # 60 attempts * 0.5s = 30 seconds max
                if os.path.exists(hls_output):
                    # Verify the m3u8 file is not empty and is new
                    file_size = os.path.getsize(hls_output)
                    if file_size > 0:
                        print(f"✓ HLS stream ready at: {hls_output} (size: {file_size} bytes)")
                        return True
                
                if i % 10 == 0:
                    print(f"  Waiting... ({i//2}s elapsed)")
                time.sleep(0.5)
            
            print("⚠ HLS stream initialization timeout")
            return False
            
        except Exception as e:
            print(f"Error starting FFmpeg: {e}")
            return False

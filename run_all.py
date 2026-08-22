import os
import sys
import time
import socket
import signal
import shutil
import atexit
import webbrowser
import subprocess
import threading
import urllib.request
from typing import Optional

# Global process handle for clean termination
frontend_proc: Optional[subprocess.Popen] = None

def print_banner():
    print(r"""
======================================================================
  OMNIDATA MASTER MDM - UNIFIED ENTERPRISE AI PLATFORM RUNNER
======================================================================
  [*] FastAPI Backend  : http://127.0.0.1:8000
  [*] Next.js Frontend : http://localhost:3000
  [*] Swagger API Docs : http://127.0.0.1:8000/docs
======================================================================
""")

def is_port_in_use(port: int, host: str = "127.0.0.1") -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        return s.connect_ex((host, port)) == 0

def kill_port_owner(port: int):
    """Frees the specified port on Windows if currently occupied by an orphaned process."""
    if sys.platform != "win32":
        return
    try:
        cmd = f'netstat -ano | findstr :{port}'
        output = subprocess.check_output(cmd, shell=True, text=True, stderr=subprocess.DEVNULL)
        for line in output.strip().splitlines():
            parts = line.strip().split()
            if len(parts) >= 5 and "LISTENING" in parts:
                pid = parts[-1]
                if pid.isdigit() and int(pid) != os.getpid() and int(pid) != 0:
                    print(f"  [*] Freeing port {port} (Terminating old process PID {pid})...")
                    subprocess.run(f"taskkill /F /PID {pid}", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        pass

def cleanup():
    """Cleanly terminates child processes on exit."""
    global frontend_proc
    if frontend_proc and frontend_proc.poll() is None:
        print("\n  [*] Stopping Next.js Frontend Server...")
        if sys.platform == "win32":
            subprocess.run(f"taskkill /F /T /PID {frontend_proc.pid}", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        else:
            try:
                frontend_proc.terminate()
            except Exception:
                pass
        frontend_proc = None

atexit.register(cleanup)

def wait_for_service(url: str, name: str, timeout: int = 35) -> bool:
    start = time.time()
    while time.time() - start < timeout:
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'HealthCheck'})
            with urllib.request.urlopen(req, timeout=1.5) as resp:
                if resp.status in (200, 304):
                    print(f"  [+] {name} is READY at {url}")
                    return True
        except Exception:
            time.sleep(0.8)
    print(f"  [!] Timeout waiting for {name} ({url})")
    return False

def check_and_install_frontend_deps(frontend_dir: str):
    """Ensure node_modules exists in the frontend folder."""
    node_modules = os.path.join(frontend_dir, "node_modules")
    if not os.path.exists(node_modules):
        print("  [*] Installing Next.js frontend dependencies (npm install)...")
        npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
        try:
            subprocess.run([npm_cmd, "install"], cwd=frontend_dir, check=True)
            print("  [+] Frontend dependencies installed successfully.")
        except Exception as e:
            print(f"  [!] Note: npm install returned {e}")

def run_frontend():
    global frontend_proc
    print("  [>] Starting Next.js Frontend Server on port 3000...")
    frontend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "frontend")
    
    check_and_install_frontend_deps(frontend_dir)
    
    npm_cmd = "npm.cmd run dev" if sys.platform == "win32" else "npm run dev"
    
    creationflags = subprocess.CREATE_NEW_PROCESS_GROUP if sys.platform == "win32" else 0
    frontend_proc = subprocess.Popen(
        npm_cmd,
        cwd=frontend_dir,
        shell=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        creationflags=creationflags
    )
    
    for line in iter(frontend_proc.stdout.readline, ''):
        line_str = line.strip()
        if line_str and not line_str.startswith("ready - started server on") and not line_str.startswith("- info"):
            print(f"  [Frontend] {line_str}")
    
    if frontend_proc.stdout:
        frontend_proc.stdout.close()
    frontend_proc.wait()

def open_browser_when_ready():
    print("  [*] Waiting for Backend & Frontend to become active...")
    backend_ok = wait_for_service("http://127.0.0.1:8000/api/metrics", "FastAPI Backend", 25)
    frontend_ok = wait_for_service("http://localhost:3000", "Next.js Frontend", 35)
    
    if backend_ok and frontend_ok:
        print("\n  ==================================================================")
        print("  [+] ALL SERVICES ONLINE! Launching website at http://localhost:3000")
        print("  ==================================================================\n")
        time.sleep(1.0)
        webbrowser.open("http://localhost:3000")
    else:
        print("\n  [!] Services started. Please open http://localhost:3000 manually.\n")

def run_backend():
    print("  [>] Starting FastAPI Backend Engine on http://127.0.0.1:8000 ...")
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, log_level="info")

def main():
    print_banner()
    
    # 1. Clean any zombie process locking ports
    kill_port_owner(8000)
    kill_port_owner(3000)
    
    # 2. Start Browser Opener Thread
    browser_thread = threading.Thread(target=open_browser_when_ready, daemon=True)
    browser_thread.start()

    # 3. Start Next.js Frontend in Background Thread
    frontend_thread = threading.Thread(target=run_frontend, daemon=True)
    frontend_thread.start()

    # 4. Run FastAPI Backend in Main Thread (Handles Ctrl+C smoothly)
    try:
        run_backend()
    except (KeyboardInterrupt, SystemExit):
        print("\n  [!] Shutting down all OmniData servers...")
    finally:
        cleanup()
        sys.exit(0)

if __name__ == "__main__":
    main()

import os
import subprocess
import time

# 🔐 Your new ngrok auth token
NEW_NGROK_TOKEN = "35HKzzVDzd04FUp83hrFXvnxFLg_3dVJFx9ufnYfTMDxo8oJU"

# 🌍 Port to expose (you can use a new one to avoid conflict)
LOCAL_PORT = 9090

def setup_new_ngrok():
    """Set up ngrok with the new token and start a new tunnel."""
    print("🔑 Adding new ngrok auth token...")
    os.system(f"ngrok config add-authtoken {NEW_NGROK_TOKEN}")

    print(f"🚀 Starting new ngrok tunnel on port {LOCAL_PORT} ...")
    process = subprocess.Popen(
        ["ngrok", "http", str(LOCAL_PORT)],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )

    time.sleep(3)
    print("🌐 New ngrok tunnel is being created... (check ngrok dashboard)")
    print(f"📊 Local API will run on http://127.0.0.1:{LOCAL_PORT}/data")
    print("🧭 You can get your new ngrok URL from: https://dashboard.ngrok.com/endpoints")

    try:
        process.wait()
    except KeyboardInterrupt:
        print("🛑 Shutting down new ngrok tunnel...")
        process.terminate()

if __name__ == "__main__":
    setup_new_ngrok()

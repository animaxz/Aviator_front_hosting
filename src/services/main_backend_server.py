"""
AGENTIX AVIATOR DATA COLLECTOR
Receives webhook data → Creates date-specific CSV → Serves data to frontend
Updated with working data flow
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from pyngrok import ngrok
import csv
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

PORT = 8080
CSV_FOLDER = r"C:\Users\barla\Downloads\New_aviator_dashboard\aviator_data"
NGROK_AUTH_TOKEN = "356X6pVHlNshdyJSWo6l4ESqlzg_6jLks1VTh1XY2Etzc36Xd"

# ==================== UTILITIES ====================

def ensure_csv_folder():
    """Create CSV folder if doesn't exist"""
    if not os.path.exists(CSV_FOLDER):
        os.makedirs(CSV_FOLDER)
        print(f"✅ Created folder: {CSV_FOLDER}")

def get_csv_filename(date_str=None):
    """Get CSV filename for a specific date"""
    if not date_str:
        date_str = datetime.now().strftime("%Y-%m-%d")
    return os.path.join(CSV_FOLDER, f"aviator_rounds_{date_str}.csv")

def init_csv_file(filepath):
    """Create CSV file with headers if it doesn't exist"""
    if not os.path.exists(filepath):
        with open(filepath, 'w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=['round', 'time', 'multiplier', 'received_at'])
            writer.writeheader()
        print(f"✅ Created CSV: {os.path.basename(filepath)}")

def round_exists(filepath, round_id):
    """Check if round already exists in CSV"""
    if not os.path.exists(filepath):
        return False
    
    with open(filepath, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row and row.get('round') == str(round_id):
                return True
    return False

def save_round_to_csv(filepath, round_id, time_val, multiplier):
    """Save a round to CSV file"""
    with open(filepath, 'a', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=['round', 'time', 'multiplier', 'received_at'])
        writer.writerow({
            'round': str(round_id),
            'time': str(time_val),
            'multiplier': str(multiplier),
            'received_at': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        })
        f.flush()  # Force write to disk immediately
        os.fsync(f.fileno())  # Ensure file is synced

# ==================== API ENDPOINTS ====================

@app.route('/webhook', methods=['POST'])
def webhook():
    """
    Receive data from Aviator (via ngrok or direct)
    Data format: {"round": "123", "time": "12:34:56", "multiplier": "5.5"}
    Creates new CSV file for that date, saves data
    """
    ensure_csv_folder()
    
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "No data"}), 400
    
    # Normalize to list
    if isinstance(data, dict):
        data = [data]
    
    print(f"\n📩 WEBHOOK RECEIVED - {len(data)} rounds at {datetime.now().strftime('%H:%M:%S')}")
    
    saved_count = 0
    duplicate_count = 0
    
    for item in data:
        round_id = item.get('round') or item.get('roundId')
        time_val = item.get('time', '')
        multiplier = item.get('multiplier', '')
        
        if not round_id:
            print(f"   ⚠️  Skipping - no round ID")
            continue
        
        # Extract date from time or use today
        date_str = datetime.now().strftime("%Y-%m-%d")
        csv_filepath = get_csv_filename(date_str)
        
        print(f"   📝 CSV Path: {csv_filepath}")
        print(f"   📝 File exists before: {os.path.exists(csv_filepath)}")
        
        # Initialize CSV if needed
        init_csv_file(csv_filepath)
        
        # Check for duplicates
        if round_exists(csv_filepath, round_id):
            print(f"   ⏭️  Round {round_id}: DUPLICATE (skipped)")
            duplicate_count += 1
            continue
        
        # Save to CSV
        try:
            save_round_to_csv(csv_filepath, round_id, time_val, multiplier)
            
            # Verify file was updated
            file_size = os.path.getsize(csv_filepath)
            print(f"   ✅ Round {round_id}: {multiplier}x saved")
            print(f"   📊 File size now: {file_size} bytes")
            saved_count += 1
        except Exception as e:
            print(f"   ❌ Error saving round {round_id}: {e}")
            import traceback
            traceback.print_exc()
    
    print(f"📊 Result: Saved {saved_count}, Duplicates {duplicate_count}\n")
    
    return jsonify({
        "status": "success",
        "saved": saved_count,
        "duplicates": duplicate_count
    }), 200

@app.route('/data', methods=['GET'])
def get_data():
    """Get all rounds from all CSV files"""
    ensure_csv_folder()
    
    print(f"\n📖 DATA ENDPOINT CALLED at {datetime.now().strftime('%H:%M:%S')}")
    rounds = []
    
    try:
        if not os.path.exists(CSV_FOLDER):
            print(f"❌ Folder not found: {CSV_FOLDER}")
            return jsonify({"rounds": []}), 200
        
        # Find all CSV files
        csv_files = sorted([f for f in os.listdir(CSV_FOLDER) if f.endswith('.csv')], reverse=True)
        print(f"📁 CSV files found: {len(csv_files)}")
        
        for filename in csv_files:
            filepath = os.path.join(CSV_FOLDER, filename)
            date_str = filename.replace('aviator_rounds_', '').replace('.csv', '')
            
            # Get file stats
            file_size = os.path.getsize(filepath)
            from time import ctime
            file_mtime = os.path.getmtime(filepath)
            mod_time = ctime(file_mtime)
            
            print(f"   📄 {filename}")
            print(f"      Size: {file_size} bytes, Modified: {mod_time}")
            
            # Read file with fresh handle
            with open(filepath, 'r', encoding='utf-8') as f:
                # Read all lines first
                all_lines = f.readlines()
                print(f"      Total lines in file: {len(all_lines)}")
                
                # Create a new reader from the lines
                import io
                f_reader = io.StringIO(''.join(all_lines))
                reader = csv.DictReader(f_reader)
                
                file_rounds = 0
                skipped_rows = 0
                for row_num, row in enumerate(reader):
                    if row and row.get('round'):
                        try:
                            # Remove 'x' or '×' from multiplier string FIRST
                            mult_str = str(row.get('multiplier', '0')).strip().lower().replace('x', '').replace('×', '').strip()
                            multiplier = float(mult_str)
                            
                            rounds.append({
                                "round": row['round'],
                                "time": row.get('time', ''),
                                "multiplier": multiplier,
                                "date": date_str
                            })
                            file_rounds += 1
                        except ValueError as e:
                            print(f"      ⚠️  Row {row_num}: Failed to parse: {row} - Error: {e}")
                            skipped_rows += 1
                    else:
                        skipped_rows += 1
                
                print(f"      Rounds loaded: {file_rounds}, Skipped: {skipped_rows}")
        
        print(f"✅ TOTAL ROUNDS: {len(rounds)}\n")
        return jsonify({"rounds": rounds}), 200
    
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e), "rounds": []}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    ensure_csv_folder()
    
    csv_files = [f for f in os.listdir(CSV_FOLDER) if f.endswith('.csv')] if os.path.exists(CSV_FOLDER) else []
    today_file = get_csv_filename()
    today_rounds = 0
    
    if os.path.exists(today_file):
        with open(today_file, 'r', encoding='utf-8') as f:
            today_rounds = sum(1 for line in f) - 1  # Subtract header
    
    return jsonify({
        "status": "✅ Healthy",
        "timestamp": datetime.now().isoformat(),
        "csv_folder": CSV_FOLDER,
        "total_csv_files": len(csv_files),
        "csv_files": csv_files,
        "today_rounds": today_rounds
    }), 200

@app.route('/stats', methods=['GET'])
def stats():
    """Statistics for all dates"""
    ensure_csv_folder()
    
    stats_list = []
    csv_files = [f for f in os.listdir(CSV_FOLDER) if f.endswith('.csv')] if os.path.exists(CSV_FOLDER) else []
    
    for filename in sorted(csv_files):
        filepath = os.path.join(CSV_FOLDER, filename)
        date_str = filename.replace('aviator_rounds_', '').replace('.csv', '')
        
        with open(filepath, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            rows = list(reader)
            
            if rows:
                multipliers = [float(r['multiplier']) for r in rows if r.get('multiplier')]
                stats_list.append({
                    "date": date_str,
                    "total_rounds": len(rows),
                    "avg_multiplier": round(sum(multipliers) / len(multipliers), 2) if multipliers else 0,
                    "max": round(max(multipliers), 2) if multipliers else 0,
                    "min": round(min(multipliers), 2) if multipliers else 0
                })
    
    return jsonify({"stats": stats_list}), 200

@app.route('/ping', methods=['GET'])
def ping():
    """Simple ping endpoint"""
    return jsonify({"status": "online", "time": datetime.now().strftime("%H:%M:%S")}), 200

# ==================== START SERVER ====================

if __name__ == '__main__':
    ensure_csv_folder()
    
    print("\n" + "="*60)
    print("🚀 AGENTIX AVIATOR DATA COLLECTOR")
    print("="*60)
    print(f"📁 CSV Folder: {CSV_FOLDER}")
    print(f"📍 Local URL:  http://localhost:{PORT}")
    
    # Setup ngrok
    try:
        ngrok.set_auth_token(NGROK_AUTH_TOKEN)
        print("\n🔄 Stopping existing ngrok tunnels...")
        ngrok.kill()
        import time
        time.sleep(1)
        
        public_url = ngrok.connect(PORT, "http").public_url
        print(f"🌍 Ngrok URL:  {public_url}")
        print(f"🔗 Webhook:    {public_url}/webhook")
        print(f"📊 Data API:   {public_url}/data")
        print(f"🏥 Health:     {public_url}/health")
    except Exception as e:
        print(f"⚠️  Ngrok error: {e}")
        print(f"📡 Using local only: http://localhost:{PORT}")
    
    print("="*60)
    print("Starting server...\n")
    
    app.run(host='0.0.0.0', port=PORT, debug=False)

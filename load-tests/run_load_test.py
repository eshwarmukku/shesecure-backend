import time
import urllib.request
import urllib.error
import json
from concurrent.futures import ThreadPoolExecutor, as_completed

def send_request(url):
    start = time.perf_counter()
    try:
        # 3 seconds timeout
        with urllib.request.urlopen(url, timeout=3) as response:
            status = response.status
            response.read() # consume body
    except urllib.error.HTTPError as e:
        status = e.code
    except Exception:
        status = 0 # connection error
    latency = (time.perf_counter() - start) * 1000 # in ms
    return status, latency

def run_load_test(target_url, num_workers=100, duration_seconds=60):
    print(f"Starting Load Test on: {target_url}")
    print(f"Configuration: {num_workers} virtual users, duration: {duration_seconds} seconds...\n")
    
    start_time = time.time()
    end_time = start_time + duration_seconds
    
    latencies = []
    status_counts = {}
    total_requests = 0
    
    # Thread pool simulating concurrent virtual users
    with ThreadPoolExecutor(max_workers=num_workers) as executor:
        futures = []
        
        while time.time() < end_time:
            # Maintain active futures matching worker count
            while len(futures) < num_workers and time.time() < end_time:
                futures.append(executor.submit(send_request, target_url))
            
            # Check completed tasks
            completed = []
            for f in futures:
                if f.done():
                    completed.append(f)
                    try:
                        status, latency = f.result()
                        latencies.append(latency)
                        status_counts[status] = status_counts.get(status, 0) + 1
                        total_requests += 1
                    except Exception as e:
                        print(f"Task error: {e}")
            
            # Remove completed
            for f in completed:
                futures.remove(f)
                
            # Short sleep to prevent CPU locking loop
            time.sleep(0.01)
            
        # Wait for any remaining tasks
        for f in as_completed(futures):
            try:
                status, latency = f.result()
                latencies.append(latency)
                status_counts[status] = status_counts.get(status, 0) + 1
                total_requests += 1
            except Exception:
                pass

    elapsed = time.time() - start_time
    rps = total_requests / elapsed if elapsed > 0 else 0
    
    print("================== LOAD TEST RESULTS ==================")
    print(f"Elapsed Time       : {elapsed:.2f} seconds")
    print(f"Total Requests Sent: {total_requests}")
    print(f"Requests Per Second: {rps:.2f} req/sec")
    
    if latencies:
        min_lat = min(latencies)
        max_lat = max(latencies)
        avg_lat = sum(latencies) / len(latencies)
        print("\nResponse Times (Latency):")
        print(f"  Min: {min_lat:.1f}ms")
        print(f"  Avg: {avg_lat:.1f}ms")
        print(f"  Max: {max_lat:.1f}ms")
    else:
        print("\nNo requests completed successfully.")
        
    print("\nStatus Codes Distribution:")
    for code, count in status_counts.items():
        desc = "OK" if code == 200 else "Connection Error" if code == 0 else f"HTTP {code}"
        print(f"  {code} ({desc}): {count} requests")
    print("======================================================")

if __name__ == "__main__":
    import sys
    duration = 60
    if len(sys.argv) > 1:
        try:
            duration = int(sys.argv[1])
        except ValueError:
            pass
    # Test local mock server
    run_load_test("http://localhost:8000/health", num_workers=100, duration_seconds=duration)

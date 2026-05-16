import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_endpoint(name, method, url, **kwargs):
    print(f"Testing {name} ({method} {url})...")
    try:
        if method == "GET":
            response = requests.get(f"{BASE_URL}{url}", **kwargs)
        elif method == "POST":
            response = requests.post(f"{BASE_URL}{url}", **kwargs)
        
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            if "application/json" in response.headers.get("content-type", ""):
                print("Response JSON:")
                print(json.dumps(response.json(), indent=2)[:500] + "...\n")
            else:
                print(f"Content-Type: {response.headers.get('content-type')}")
                print(f"Length: {len(response.content)} bytes\n")
        else:
            print(f"Error: {response.text}\n")
    except Exception as e:
        print(f"Exception: {e}\n")

if __name__ == "__main__":
    test_endpoint("Dashboard Summary", "GET", "/dashboard/summary")
    test_endpoint("Borrowers List", "GET", "/ews/borrowers?page=1&limit=10")
    test_endpoint("Borrowers List RED", "GET", "/ews/borrowers?zone=RED")
    test_endpoint("Borrower Detail", "GET", "/ews/borrowers/SME-0001")
    test_endpoint("Alerts", "GET", "/ews/alerts")
    test_endpoint("Limit Reviews", "GET", "/clo/reviews?page=1&limit=10")
    test_endpoint("Limit Review Detail", "GET", "/clo/reviews/eb3cba07-49e7-4f57-84b3-07fd51ee111a")
    test_endpoint("Approve Limit Review", "POST", "/clo/reviews/eb3cba07-49e7-4f57-84b3-07fd51ee111a/approve")
    test_endpoint("RIA Query", "POST", "/ria/query", json={"query": "What is the single borrower exposure limit?"})
    test_endpoint("RIA History", "GET", "/ria/history")
    test_endpoint("RIA Documents", "GET", "/ria/documents")
    test_endpoint("Borrower Report PDF", "GET", "/ews/borrowers/SME-0001/report")
    test_endpoint("Limit Review Report PDF", "GET", "/clo/reviews/eb3cba07-49e7-4f57-84b3-07fd51ee111a/report")
    test_endpoint("Watchlist Excel", "GET", "/ews/export/watchlist")

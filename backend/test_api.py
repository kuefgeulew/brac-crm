import requests
import json

response = requests.get('http://localhost:8000/api/ews/borrowers/SME-DEMO')
print(json.dumps(response.json(), indent=2))
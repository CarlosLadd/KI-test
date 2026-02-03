from google import genai
from dotenv import load_dotenv
import os

load_dotenv()

client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

try:
    print("Listing models...")
    # The SDK might have a different method for listing models, checking documentation or trying standard pattern
    # For google-genai, it's often client.models.list()
    for model in client.models.list():
        print(model.name)
except Exception as e:
    print(f"Error listing models: {e}")

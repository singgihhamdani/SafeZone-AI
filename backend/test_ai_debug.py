import sys
import traceback
from app.services.ai_service import generate_emergency_summary, _fetch_current_weather

print("--- 1. Testing Open-Meteo Fetch ---")
try:
    weather = _fetch_current_weather(-7.311688, 109.724321)
    print(f"Weather Data: {weather}")
except Exception as e:
    print(f"Weather Fetch Error: {e}")
    traceback.print_exc()

print("\n--- 2. Testing Gemini AI Generation ---")
try:
    result = generate_emergency_summary(-7.311688, 109.724321, "Tinggi")
    print("\nResulting AI Summary:")
    print(result)
except Exception as e:
    print(f"\nGemini Generation FATAL ERROR: {e}")
    traceback.print_exc()

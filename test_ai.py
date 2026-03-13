import sys
import traceback
from app.services.ai_service import generate_emergency_summary

try:
    print(generate_emergency_summary(-7.311688, 109.724321, "Tinggi", 45.5))
except Exception as e:
    traceback.print_exc()

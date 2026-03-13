import sys
from app.services.ai_service import generate_emergency_summary

try:
    print(generate_emergency_summary(-7.311688, 109.724321, "Tinggi"))
except Exception as e:
    import traceback
    traceback.print_exc()

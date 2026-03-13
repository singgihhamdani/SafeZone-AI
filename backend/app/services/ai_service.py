import os
import io
import base64
from PIL import Image
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure Gemini with the provided API key
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
# Default to a lightweight model for snappy summary responses
model = genai.GenerativeModel('gemini-2.5-flash')

def generate_emergency_summary(latitude: float, longitude: float, current_risk_level: str) -> str:
    """
    Calls the Gemini API to generate a short, actionable emergency summary.
    """
    if not GEMINI_API_KEY:
        return "Warning: AI API Key not configured. Risk level: " + current_risk_level

    prompt = f"""
    You are an emergency disaster response AI named SafeZone AI.
    The user is currently at coordinates (Lat: {latitude}, Lon: {longitude}).
    The calculated environmental risk level at this location is: {current_risk_level.upper()}.
    
    Please provide an extremely short, clear, and actionable emergency instruction for the user in Indonesian. 
    Do not use markdown, keep it under 3 sentences. Be reassuring but firm about the risk level.
    """
    
    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Error calling Gemini AI: {e}")
        return f"Terjadi kesalahan saat memproses panduan AI. Tetap waspada, tingkat risiko lingkungan Anda: {current_risk_level}."

def verify_hazard_image(base64_image: str) -> bool:
    """
    Evaluates a user-uploaded image using Gemini Vision AI.
    Returns True if the image appears to be a legitimate disaster/hazard.
    Returns False if it is spam or unrelated.
    """
    if not GEMINI_API_KEY:
        print("Warning: Gemini API Key not configured. Accepting image by default.")
        return True
        
    try:
        # Strip header like "data:image/jpeg;base64," if present
        if "," in base64_image:
            base64_data = base64_image.split(",")[1]
        else:
            base64_data = base64_image
            
        image_bytes = base64.b64decode(base64_data)
        img = Image.open(io.BytesIO(image_bytes))
        
        vision_model = genai.GenerativeModel('gemini-1.5-flash')
        
        prompt = """
        Anda adalah Asisten Pakar Mitigasi Bencana Alam.
        Analisis gambar ini secara saksama. 
        Apakah terdapat bukti kuat adanya rintangan fisik yang signifikan atau bahaya bencana di jalanan (seperti tanah longsor, pohon tumbang menutupi aspal, banjir parah, atau jalan terputus/hancur)?
        Hanya balas dengan kata "YA" jika terbukti ada penghalang darurat fisik. 
        Balas "TIDAK" jika gambar adalah ruangan dalam rumah, foto kucing, selfie biasa, jalanan bersih normal, atau gambar tidak relevan lainnya.
        Jawaban murni hanya teks "YA" atau "TIDAK".
        """
        
        response = vision_model.generate_content([prompt, img])
        result = response.text.strip().upper()
        
        print(f"[AI Vision Verification Result] {result}")
        if "YA" in result:
            return True
        return False
        
    except Exception as e:
        print(f"Error validating image via Gemini: {e}")
        # In emergency mode, if vision API fails, default to rejecting to be safe against mass automated spam? 
        # Or accept to prioritize victim reports? 
        # For IDCamp MVP, we will accept if the API crashes so it doesn't block the core UI.
        return True

"""
Risk analysis service — calculates environmental risk score at a coordinate.

Aligned with:
  - PRD Feature 1 (AI Risk Analysis)
  - TDD Section 8 (Risk Model Design)

Input features used (V1 — rule-based):
  - Terrain slope (from slope.tif)
  - Elevation (from elevation.tif)

Output:
  - risk_score: float 0-1
  - risk_category: RENDAH / SEDANG / TINGGI
"""

from app.utils import gis_data_loader


# --- Thresholds ---
# Slope thresholds (degrees)
SLOPE_LOW = 10.0      # Below this = low risk
SLOPE_MEDIUM = 25.0   # Below this = medium risk, above = high risk

# Elevation thresholds (meters)
ELEV_LOW = 100.0      # Below this = higher risk (river valley)
ELEV_MEDIUM = 300.0   # Above this = lower risk bonus


def calculate_risk_at_point(lat: float, lon: float) -> dict:
    """
    Calculate environmental risk score at a given coordinate.
    
    Returns:
        dict with keys: slope, elevation, risk_score, risk_category
    """
    slope = gis_data_loader.get_slope_at_point(lat, lon)
    elevation = gis_data_loader.get_elevation_at_point(lat, lon)
    
    # Handle out-of-bounds or nodata
    if slope < 0 or elevation < 0:
        return {
            "latitude": lat,
            "longitude": lon,
            "slope_degrees": None,
            "elevation_meters": None,
            "risk_score": None,
            "risk_category": "TIDAK DIKETAHUI",
            "message": "Koordinat berada di luar cakupan data Kabupaten Banjarnegara."
        }
    
    # --- Slope component (60% weight) ---
    if slope < SLOPE_LOW:
        slope_risk = 0.1
    elif slope < SLOPE_MEDIUM:
        # Linear interpolation between low and medium
        slope_risk = 0.1 + 0.5 * ((slope - SLOPE_LOW) / (SLOPE_MEDIUM - SLOPE_LOW))
    else:
        # High slope
        slope_risk = 0.6 + 0.4 * min(1.0, (slope - SLOPE_MEDIUM) / 20.0)
    
    # --- Elevation component (40% weight) ---
    if elevation < ELEV_LOW:
        elev_risk = 0.8  # River valley — high risk
    elif elevation < ELEV_MEDIUM:
        elev_risk = 0.4  # Middle ground
    else:
        elev_risk = 0.1  # High ground — low risk
    
    # --- Combined risk score ---
    risk_score = round(slope_risk * 0.6 + elev_risk * 0.4, 3)
    
    # --- Categorize ---
    if risk_score < 0.3:
        risk_category = "RENDAH"
    elif risk_score < 0.6:
        risk_category = "SEDANG"
    else:
        risk_category = "TINGGI"
    
    return {
        "latitude": lat,
        "longitude": lon,
        "slope_degrees": round(slope, 2),
        "elevation_meters": round(elevation, 2),
        "risk_score": risk_score,
        "risk_category": risk_category,
    }

# Technical Design Document (TDD)

## Project Name

SafeZone AI

## Document Purpose

This document describes the technical design and architecture of SafeZone AI. It provides guidance for developers and AI coding assistants to implement the system based on the product requirements defined in the PRD.

The document explains system components, architecture, data flow, APIs, database design, and deployment strategy.

---

# 1. System Overview

SafeZone AI is a web-based geospatial decision-support platform that helps users identify immediate escape routes during disasters such as landslides.

The system combines:

* Geospatial analysis
* Machine learning risk assessment
* Interactive web mapping
* Generative AI text summaries
* Community hazard reporting
* Accessibility features (Voice/Text-to-Speech & High-Contrast Mode)

The platform will allow users to visualize disaster risks, locate safe zones, and generate evacuation routes through a web dashboard.

---

# 2. System Architecture

The application follows a **three-layer architecture**.

Client Layer
Handles user interaction and map visualization.

Application Layer
Processes API requests, performs GIS analysis, and manages business logic.

Data Layer
Stores geospatial data, user reports, and environmental datasets.

Architecture Flow:

User Browser
↓
Frontend Web Application
↓
Backend API
↓
GIS Processing Layer
↓
Database

---

# 3. Technology Stack

Frontend (Progressive Web App)

* React
* Progressive Web App (PWA) configuration (Service Workers, Web App Manifest)
* Leaflet for map visualization
* TailwindCSS for UI styling
* Web Speech API (for Text-to-Speech)

Backend

* Python
* FastAPI

GIS Processing

* GeoPandas
* Rasterio
* Shapely
* optional integration with Google Earth Engine

Machine Learning & AI

* scikit-learn
* Random Forest or Gradient Boosting model
* LLM API Integration (e.g., OpenAI API or local lightweight LLM) for Generative emergency summaries

Database

* PostgreSQL
* PostGIS extension

Infrastructure

* GitHub for version control
* Cloud hosting for deployment
* Docker for containerization

---

# 4. System Components

Frontend Components

Dashboard Page
Displays interactive map and disaster layers.

Map Component
Renders map tiles and overlays.

Risk Layer
Displays environmental risk zones.

Safe Zone Layer
Displays detected safe areas.

Report Form
Allows users to submit hazard reports.

Location Override Component
Allows manual map clicking to establish coordinates if the browser's Geolocation API is blocked or disabled.

Offline Compass Fallback
A resilience mechanism that kicks in when the backend API timeouts. Calculates and displays the Haversine bearing to the nearest cached Safe Zone.

Sidebar Panel / UI Elements
* Displays auto-tracked user location (via HTML5 Geolocation API), risk level, and navigation tools.
* Generative AI emergency summary text.
* Accessibility toggles (High-Contrast Mode, Voice Navigation).
* Offline Map Precaching button with progress bar.

Offline Map Precaching Module (`tileDownloader.js`)
Converts Banjarnegara bounding box coordinates (Lat/Lng) into OSM Tile XYZ indices at zoom levels 11-14. Uses the browser's `CacheStorage API` (`caches.open('map-tiles-cache')`) to batch-fetch and store tiles, enabling full map visualization offline. Workbox `runtimeCaching` with `CacheFirst` strategy intercepts OSM tile requests from the Service Worker.

---

Backend Components

API Controller
Handles HTTP requests.

Risk Analysis Service
Processes environmental data to calculate risk scores.

Dynamic Escape Node Service
Dynamically scans the OSM road network via a k-d tree to find the nearest structurally safe road segment (considering slope and landslide neighborhood checks) for immediate evacuation.

Routing Service
Generates evacuation routes using shortest-path algorithms (e.g., Dijkstra/A*) with dynamic "Penalty Weights":
* **Topographic Penalty:** Segments that traverse steep slopes (>15 degrees) receive mathematical penalties to ensure the algorithm favors flatter, safer detours.
* **Crowd-sourced Hazard Penalty:** Dynamically queries the database for recently active hazard reports, applying massive penalties (e.g., 10,000x multiplier) to road networks within a 50-100m radius of the reported hazard, forcing an evasive reroute.

Generative AI Service
Fetches or generates short emergency summary texts using an LLM based on user risk context.

Report Service
Handles hazard report submissions. Integrates AI Vision verification gate before database persistence.

AI Vision Verification Service (`verify_hazard_image` in `ai_service.py`)
Decodes Base64 image data from hazard reports and sends it to the `gemini-1.5-flash` Vision model with a strict disaster-domain prompt. Returns a boolean verdict (valid hazard or spam/hoax). If the image is rejected, the report is blocked with HTTP 400 before reaching the database, preventing false hazard penalties from corrupting evacuation routes.

---

GIS Processing Layer

DEM Processing
Calculates terrain slope and elevation.

Risk Mapping
Combines environmental variables to produce hazard risk maps.

Dynamic Escape Node Detection
Filters safe terrain areas on-the-fly dynamically around the user's location based on predefined BNPB safety criteria (avoiding steep slopes).

---

# 5. Data Pipeline

Environmental data is processed before being used in the system. **To ensure a lightweight system ("Small Apps" requirement), data is spatially filtered at the source.**

Step 1
Load datasets such as DEM, rainfall, and land cover. **Clip/mask all static datasets (DEM, OSM Roads, Land Cover) strictly to the administrative boundary polygon of Kabupaten Banjarnegara.**

Step 2
Generate derived layers:

* slope map
* elevation classification
* hydrological proximity

Step 3
Combine layers into a risk score.

Step 4
Store processed, pre-computed results in the geospatial PostgreSQL database. Only dynamic data (e.g., real-time precipitation, user locations) will be queried live.

---

# 6. Database Schema

Table: users

Fields:

* id
* name
* email
* created_at

---

Table: hazard_reports

Fields:

* id
* user_id
* report_type
* description
* latitude
* longitude
* image_url
* created_at

---

Table: safe_zones [DEPRECATED by Dynamic Routing]

Fields:

* id
* geometry
* risk_score
* accessibility_score
* created_at

---

Table: evacuation_routes

Fields:

* id
* origin_point
* destination_point
* route_geometry
* estimated_time

---

# 7. API Specification

Base URL

/api

---

GET /risk-map

Description
Returns environmental risk zones.

Response

* risk level
* geometry data

---

GET /safe-zones [DEPRECATED]

Description
*This endpoint is deprecated as the system now uses dynamic immediate escape routing.* Returns safe zone locations.

Parameters

* latitude
* longitude

---

GET /evacuation-route

Description
Returns the safest evacuation route. The pathfinding process strictly avoids topographic dangers (steep slopes) and dynamically bypasses recently reported community hazards (blocked roads).

Parameters

* origin_lat
* origin_lng

*(Note: `destination_id` is no longer required as the nearest safe escape node is determined dynamically by the backend during the request).*

---

GET /emergency-summary

Description
Returns a short Generative AI text summary based on the given user coordinates and local risk level.

Parameters

* latitude
* longitude
* current_risk_level

---

POST /report-hazard

Description
Submit a hazard report.

Payload

* report_type
* description
* latitude
* longitude
* photo

---

GET /reports

Description
Returns community hazard reports.

---

# 8. Risk Model Design

The system uses environmental variables to estimate hazard risk.

Input features:

* terrain slope
* rainfall intensity
* elevation
* land cover
* distance to rivers

Machine learning model:

Random Forest classifier.

Output:

* probability score
* risk category

Risk categories:

Low
Medium
High

---

# 9. Safe Zone Detection Algorithm

Safe zones are identified using geospatial filtering rules.

Criteria include:

* slope below defined threshold
* outside high-risk areas
* accessible by road network
* safe distance from rivers

Clustering algorithms may be used to group nearby safe locations.

---

# 10. Frontend Application Structure

Directory structure:

frontend

src

components

* Map
* Sidebar
* RiskLayer
* SafeZoneLayer
* ReportForm

pages

* Dashboard

services

* apiService

---

# 11. Backend Application Structure

backend

app

api

* routes

services

* risk_service
* safezone_service
* routing_service
* report_service

models

* database_models

utils

* gis_utils

---

# 12. Deployment Architecture

Frontend

Hosted as a static web application.

Backend

Deployed as a REST API service.

Database

Hosted on managed PostgreSQL with PostGIS.

Deployment Flow:

Frontend
→ Web Hosting Platform

Backend
→ Cloud Application Platform

Database
→ Cloud PostgreSQL Service

---

# 13. Security Considerations

Basic authentication for report submissions.

Input validation for API requests.

Rate limiting to prevent abuse.

Secure environment variables for API keys.

---

# 14. Performance Considerations

Use spatial indexing in the database.

Cache frequently accessed map layers.

Precompute risk maps to reduce runtime processing.

Optimize map tile rendering.

Service Workers to cache PWA assets (HTML, CSS, JS, and essential base maps) for offline fallback support.

---

# 15. Future Improvements

Integration with real-time weather data (BMKG/OpenWeather/Open-Meteo) for landslide precipitation analysis.

Proactive Web Push Notification system (Social EWS) via PWA Service Worker for community-triggered alerts.
* **Frontend Push Handler:** Updating `vite-plugin-pwa` configuration to inject custom Service Worker code that listens for the `push` event and triggers system-level `showNotification()`.
* **Subscription Management:** Utilizing the browser's `PushManager` API and public VAPID keys to prompt users for notification permissions. Sending the generated `endpoint` and encryption keys (`p256dh`, `auth`) to the backend.
* **Backend Trigger (`pywebpush`):** Upgrading `report_service.py` to calculate a "Danger Radius" (e.g., 5km) around newly validated severe hazard reports. The backend will query the `UserSubscription` table for affected users and use their stored tokens to blast the encrypted warning payload directly to Google/Apple Push Servers.

Integration with national Early Warning Systems (EWS) like BMKG/BNPB.
* **Backend EWS Service (`ews_service.py`):** Requires building a scheduled polling mechanism (e.g., using Celery with Redis or APScheduler) to constantly pull regional alerts from open governmental APIs.
* **National Alert Webhooks:** Exposing endpoints for local BPBDs to push critical incident data securely directly into our mapping engine.
* **Mass SMS Gateway Layer:** Implementing an asynchronous message queue (RabbitMQ/Celery) to batch-process SMS API requests (via Twilio/Infobip) targeted geographically based on `User.last_known_location` bounding boxes during severe emergencies.

**Post-Disaster & EWS Resilience Architecture:**
* **SOS Triage Database:** New schema models for `RescueRequest` tracking real-time victim locations, and `SafeZoneCapacity` tracking medical/logistical supplies at designated evacuation nodes.
* **Human-in-the-Loop (HITL) Dashboard:** A secure Next.js/React administration panel for BPBD operators to manually review and approve/reject AI-validated "CRITICAL" hazard reports before triggering mass `pywebpush` or SMS broadcasting payloads.
* **Low-Tech USSD/SMS Engine:** A lightweight FastAPI endpoint integrating with telecom USSD/SMS APIs to parse incoming text messages (e.g., "POSISI -7.4 109.7"), run the routing algorithm offline, and reply with plain-text compass directives.

Support for additional disaster types (floods, earthquakes, volcanic eruptions).

Support for detecting specific landslide phenomena (Soil Creep, Debris Flow). This will require extending the `gis_data_loader.py` and the Data Pipeline to ingest and process:
* **Soil/Geology Polygons (`.geojson` / `.shp`):** For Soil Creep (Tanah Rayapan) susceptibility mapping (identifying high-clay soil compositions).
* **Land Cover Rasters (`.tif`):** To assign friction/resistance weights based on vegetation density.
* **Hydrological River Networks (`.geojson` LineStrings):** To calculate 50-100m buffer zones tracking Debris Flow (Aliran Bahan Rombakan) paths along valley bottoms.

AI predictive simulation modeling (LSTM/fluid dynamics) for real-time hazard progression forecasting.

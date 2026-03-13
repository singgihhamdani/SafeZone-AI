/**
 * tileDownloader.js - Utility for downloading map tiles to browser's CacheStorage
 * specifically for offline scenarios (Emergency/PWA).
 */

// Banjarnegara Rough Bounding Box
const BBOX = {
  minLat: -7.55,
  maxLat: -7.15,
  minLng: 109.35,
  maxLng: 109.85
};

// Target zoom levels for offline viewing
const ZOOM_LEVELS = [11, 12, 13, 14];
const CACHE_NAME = 'map-tiles-cache';

/**
 * Converts Geocoordinates to OpenStreetMap Tile XYZ format.
 */
function latLngToTileXY(lat, lng, zoom) {
  const n = Math.pow(2, zoom);
  const x = Math.floor((lng + 180) / 360 * n);
  const latRad = lat * Math.PI / 180;
  const y = Math.floor(
    (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n
  );
  return { x, y, z: zoom };
}

/**
 * Generates an array of all Tile URLs covering the Bounding Box at specified zoom levels.
 */
function generateTileUrls(bbox, zooms) {
  const urls = [];
  // Standard OSM domain rotation
  const subdomains = ['a', 'b', 'c'];
  let subIndex = 0;

  zooms.forEach(zoom => {
    const topLeft = latLngToTileXY(bbox.maxLat, bbox.minLng, zoom);
    const bottomRight = latLngToTileXY(bbox.minLat, bbox.maxLng, zoom);

    for (let x = topLeft.x; x <= bottomRight.x; x++) {
      for (let y = topLeft.y; y <= bottomRight.y; y++) {
        const subdomain = subdomains[subIndex % subdomains.length];
        // HTTP URL pattern matched by Workbox runtimeCaching
        urls.push(`https://${subdomain}.tile.openstreetmap.org/${zoom}/${x}/${y}.png`);
        subIndex++;
      }
    }
  });

  return urls;
}

/**
 * Fetches and stores the tile URLs in the browser CacheStorage API.
 */
export async function downloadMapTiles(onProgress) {
  try {
    const urls = generateTileUrls(BBOX, ZOOM_LEVELS);
    const totalTiles = urls.length;
    let cachedCount = 0;

    // Report initial total to UI
    if (onProgress) onProgress({ status: 'Starting', current: 0, total: totalTiles });

    const cache = await window.caches.open(CACHE_NAME);

    // Download in smaller batches to not overwhelm browser limits
    const BATCH_SIZE = 10; 
    
    for (let i = 0; i < urls.length; i += BATCH_SIZE) {
      const batch = urls.slice(i, i + BATCH_SIZE);
      
      const promises = batch.map(async (url) => {
        try {
          // Check if already in cache
          const match = await cache.match(url);
          if (!match) {
            // Fetch and put
            const response = await fetch(url, { mode: 'cors' });
            if(response.ok) {
              await cache.put(url, response.clone());
            }
          }
        } catch (err) {
            // Ignore single tile failures to not halt the entire process
            console.warn(`Failed fetching tile ${url} for offline caching. Error: ${err}`);
        }
        cachedCount++;
      });

      await Promise.all(promises);
      
      // Update UI Progress Counter
      if (onProgress) onProgress({ status: 'Downloading', current: cachedCount, total: totalTiles });
    }

    if (onProgress) onProgress({ status: 'Complete', current: totalTiles, total: totalTiles });
    return true;

  } catch (err) {
    console.error("Error during map tile precaching:", err);
    throw err;
  }
}

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { RESTAURANTS_DATA, USER_LAT, USER_LNG } from '../data';
import { Restaurant } from '../types';
import { Star, MapPin, Compass, Search, X, Activity, Navigation, Info, ExternalLink, Locate, Phone, CheckCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getDistanceInKm, formatDistance } from '../utils/geo';

interface MapPageProps {
  onSelectRestaurant: (restaurantId: string) => void;
  userCoords: { lat: number; lng: number };
  isGpsActive: boolean;
  gpsError: string | null;
  requestGpsLocation: () => void;
}

export default function MapPage({ 
  onSelectRestaurant,
  userCoords,
  isGpsActive,
  gpsError,
  requestGpsLocation
}: MapPageProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const userMarkerRef = useRef<any>(null);
  
  const [selectedRest, setSelectedRest] = useState<Restaurant | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('barchasi');
  const [nearestFilterRadius, setNearestFilterRadius] = useState<number | null>(null); // in km (0.5, 1, 3, 5)
  const [shouldFocusOnUser, setShouldFocusOnUser] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(13);

  const categoriesList = ['barchasi', 'Catering', 'Kofexona', 'Biznes tushlik', 'Sog\'lom taomlar', 'Premium', 'Halol taomlar', 'Fast Food'];

  // Handle My Location Click
  const handleMyLocationClick = () => {
    setShouldFocusOnUser(true);
    requestGpsLocation();
  };

  // Center on user location when coordinates load and button was clicked
  useEffect(() => {
    if (shouldFocusOnUser) {
      const map = mapRef.current;
      if (map) {
        map.setView([userCoords.lat, userCoords.lng], 17, { animate: true, duration: 1.0 });
        if (userMarkerRef.current) {
          userMarkerRef.current.openPopup();
        }
      }
      setShouldFocusOnUser(false);
    }
  }, [userCoords, shouldFocusOnUser]);

  // Filter & sort restaurants dynamically based on calculated distance
  const filteredAndSortedRestaurants = useMemo(() => {
    const list = RESTAURANTS_DATA.map(res => {
      const dist = getDistanceInKm(userCoords.lat, userCoords.lng, res.lat, res.lng);
      return {
        ...res,
        calculatedDistance: dist
      };
    });

    // Apply category & search query and optional radius filters
    const filtered = list.filter(res => {
      const matchSearch = res.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          res.address.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchCat = selectedCategory === 'barchasi' || 
                       res.categories.some(c => c.toLowerCase().includes(selectedCategory.toLowerCase()));
      
      const matchRadius = nearestFilterRadius === null || res.calculatedDistance <= nearestFilterRadius;
      
      return matchSearch && matchCat && matchRadius;
    });

    // Sort nearest first!
    return filtered.sort((a, b) => a.calculatedDistance - b.calculatedDistance);
  }, [searchQuery, selectedCategory, nearestFilterRadius, userCoords]);

  // Leaflet initialization
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapContainerRef.current || mapRef.current) return;

    // 1. Initialize map centered initially on current coordinates
    const map = L.map(mapContainerRef.current, {
      center: [userCoords.lat, userCoords.lng],
      zoom: 13,
      zoomControl: false,
    });
    mapRef.current = map;

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom());
    });

    // 2. Add gorgeous light design Voyager tile layers
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(map);

    // 3. Add Custom Zoom control
    L.control.zoom({
      position: 'bottomright'
    }).addTo(map);

    // Cleanup map on unmount
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Sync user marker when coordinates change
  useEffect(() => {
    const L = (window as any).L;
    const map = mapRef.current;
    if (!L || !map) return;

    // Remove old marker if exists
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    const userMarkerIcon = L.divIcon({
      className: 'user-location-marker',
      html: `
        <div class="relative flex items-center justify-center w-8 h-8">
          <div class="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-45" style="animation-duration: 2s;"></div>
          <div class="relative w-4.5 h-4.5 bg-blue-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center"></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    userMarkerRef.current = L.marker([userCoords.lat, userCoords.lng], { icon: userMarkerIcon })
      .addTo(map)
      .bindPopup(`<div class="p-2 font-black text-center text-xs text-blue-700">📍 Siz shu yerdasiz</div>`);

    // If active, open is enabled
    if (isGpsActive) {
      userMarkerRef.current.openPopup();
    }
  }, [userCoords, isGpsActive]);

  // Sync Restaurant Markers when filtered list changes (dynamic clustering zoom level support)
  useEffect(() => {
    const L = (window as any).L;
    const map = mapRef.current;
    if (!L || !map) return;

    // Clear existing markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Draw new markers
    filteredAndSortedRestaurants.forEach((res) => {
      let pinColor = '#0F5132'; // Emerald/Traditional
      let svgIcon = '';
      const catStr = res.categories.join(' ').toLowerCase();
      
      if (catStr.includes('catering') || catStr.includes('katering')) {
        pinColor = '#7c3aed'; // Velvet Purple for Catering
        svgIcon = `
          <svg class="w-3.5 h-3.5 text-white shrink-0 fill-none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 18h12M12 2v16M8 8V6a4 4 0 0 1 8 0v2" />
          </svg>
        `;
      } else if (catStr.includes('kofexona') || catStr.includes('coffee') || catStr.includes('cafe')) {
        pinColor = '#b45309'; // Copper Brown for Cafes & Coffee Shops
        svgIcon = `
          <svg class="w-3.5 h-3.5 text-white shrink-0 fill-none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z" />
            <line x1="6" y1="2" x2="6" y2="4" />
            <line x1="10" y1="2" x2="10" y2="4" />
            <line x1="14" y1="2" x2="14" y2="4" />
          </svg>
        `;
      } else if (catStr.includes('biznes tushlik') || catStr.includes('business lunch')) {
        pinColor = '#4f46e5'; // Indigo for Business Lunch
        svgIcon = `
          <svg class="w-3.5 h-3.5 text-white shrink-0 fill-none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </svg>
        `;
      } else if (catStr.includes('sog\'lom taomlar') || catStr.includes('healthy')) {
        pinColor = '#16a34a'; // Grass Green for Healthy Foods
        svgIcon = `
          <svg class="w-3.5 h-3.5 text-white shrink-0 fill-none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
            <path d="M12 6a6 6 0 0 0-6 6h12a6 6 0 0 0-6-6z" />
          </svg>
        `;
      } else if (catStr.includes('premium') || catStr.includes('shohona')) {
        pinColor = '#ca8a04'; // Gold for Premium Stores
        svgIcon = `
          <svg class="w-3.5 h-3.5 text-white shrink-0 fill-none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        `;
      } else if (catStr.includes('halol taomlar') || catStr.includes('halal')) {
        pinColor = '#15803d'; // Forest green for Halal Restaurants
        svgIcon = `
          <svg class="w-3.5 h-3.5 text-white shrink-0 fill-none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 11 2 2 4-4" />
          </svg>
        `;
      } else if (catStr.includes('fast food') || catStr.includes('lavash') || catStr.includes('burger') || catStr.includes('pizza')) {
        pinColor = '#ea580c'; // Amber Orange for Fast casual
        svgIcon = `
          <svg class="w-3.5 h-3.5 text-white shrink-0 fill-none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 10.5a8.5 8.5 0 0 1 17 0H2z"/>
            <path d="M3 14h18M3 17h18a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/>
          </svg>
        `;
      } else {
        svgIcon = `
          <svg class="w-3.5 h-3.5 text-white shrink-0 fill-none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2v2M5 2c0 .8-.4 1.2-1 1.6M19 2c0 .8.4 1.2 1 1.6M3 11c0 4.4 3.6 8 8 8h2c4.4 0 8-3.6 8-8H3z"/>
          </svg>
        `;
      }

      // If zoom limit is low, render only a clean pulsing circle to prevent marker crowding (excellent clustering solution!)
      const restMarkerIcon = L.divIcon({
        className: 'restaurant-map-pin',
        html: zoomLevel < 13 ? `
          <div class="relative flex items-center justify-center w-6 h-6 select-none cursor-pointer group">
            <div class="absolute w-5 h-5 rounded-full opacity-20 group-hover:opacity-40 animate-pulse" style="background-color: ${pinColor};"></div>
            <div class="w-3.5 h-3.5 rounded-full border-2 border-white shadow-md transition-all duration-300 group-hover:scale-125" style="background-color: ${pinColor};"></div>
          </div>
        ` : `
          <div class="flex flex-col items-center justify-end" style="width: 140px; height: 60px;">
            <div class="flex flex-col items-center select-none cursor-pointer transition-all duration-300 transform hover:scale-105 hover:-translate-y-0.5 group">
              <!-- Label / Speech bubble badge -->
              <div class="px-2.5 py-1.5 rounded-xl text-[10px] md:text-xs font-bold text-white flex items-center gap-1.5 shadow-md border-[1.5px] border-white transition-all group-hover:shadow-lg whitespace-nowrap"
                   style="background-color: ${pinColor};">
                ${svgIcon}
                <span class="max-w-[75px] md:max-w-[90px] truncate inline-block">${res.name.split(' ')[0]}</span>
              </div>
              
              <!-- Map pin Pointer/Stem -->
              <div class="w-0.5 h-1.5" style="border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 5px solid ${pinColor}; border-width: 5px 5px 0 5px; margin-top: -1px;"></div>
              
              <!-- Anchor Dot pointing exactly to location coordinate -->
              <div class="w-2.5 h-2.5 bg-white border-2 rounded-full -mt-0.5 shadow-sm transition-all group-hover:bg-amber-400" 
                   style="border-color: ${pinColor}; box-shadow: 0 1px 3px rgba(0,0,0,0.15);"></div>
            </div>
          </div>
        `,
        iconSize: zoomLevel < 13 ? [24, 24] : [140, 60],
        iconAnchor: zoomLevel < 13 ? [12, 12] : [70, 60]
      });

      const marker = L.marker([res.lat, res.lng], { icon: restMarkerIcon })
        .addTo(map)
        .on('click', () => {
          setSelectedRest(res);
          map.setView([res.lat, res.lng], 15, { animate: true, duration: 0.6 });
        });

      markersRef.current.push(marker);
    });
  }, [filteredAndSortedRestaurants, zoomLevel]);

  // Command map to focus on a particular restaurant from sidebar checklist click
  const focusOnRestaurant = (res: Restaurant) => {
    setSelectedRest(res);
    const map = mapRef.current;
    if (map) {
      map.setView([res.lat, res.lng], 16, { animate: true, duration: 0.8 });
    }
  };

  // Selected rest distance lookups
  const selectedRestCalculatedDistance = selectedRest 
    ? getDistanceInKm(userCoords.lat, userCoords.lng, selectedRest.lat, selectedRest.lng)
    : 0;

  return (
    <div className="relative w-full h-[calc(100vh-108px)] md:h-[calc(100vh-64px)] flex overflow-hidden font-sans" id="maps-view-container">
      {/* 1. Left Side Control Panel / Side Drawer (Desktop) */}
      <div className="absolute lg:relative z-10 top-4 left-4 bottom-4 w-[340px] md:w-[380px] rounded-2xl glass shadow-xl flex flex-col pointer-events-auto h-[calc(100%-32px)] overflow-hidden transition-all duration-300 border border-slate-200/60" id="maps-search-drawer">
        
        {/* Drawer Search & Input Panel */}
        <div className="p-4 bg-white border-b border-slate-100 flex flex-col gap-3 shrink-0" id="drawer-input-block">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Compass className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 tracking-tight font-display">Lazzo Interaktiv Xarita</h2>
              <p className="text-[10px] text-slate-400">Yaqin-atrofdagi oziq-ovqat nuqtalarini kashf qiling</p>
            </div>
          </div>

          {/* Text Input Search */}
          <div className="relative" id="drawer-search-wrapper">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text" 
              placeholder="Joy nomini yozing..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-[#F8F9FA] border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none transition-all placeholder:text-slate-400"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filtering buttons */}
          <div className="flex gap-1 overflow-x-auto scrollbar-none py-1 -mx-2 px-2" id="drawer-cat-filters">
            {categoriesList.map((cat) => {
              const isSel = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-[10px] whitespace-nowrap font-bold border transition-colors shrink-0 cursor-pointer ${
                    isSel 
                    ? 'bg-primary border-primary text-white' 
                    : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {cat === 'barchasi' ? 'Barchasi' : cat}
                </button>
              );
            })}
          </div>

          {/* Menga Yaqin Filter segment - Extra feature! */}
          <div className="border-t border-slate-100 pt-2 flex flex-col gap-1.5 shrink-0" id="menga-yaqin-filter-block">
            <button 
              onClick={() => {
                if (nearestFilterRadius === null) {
                  setNearestFilterRadius(3); // default to 3 km when activated
                  if (!isGpsActive) {
                    requestGpsLocation(); // query GPS
                  }
                } else {
                  setNearestFilterRadius(null);
                }
              }}
              className={`w-full py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-between gap-1 border cursor-pointer ${
                nearestFilterRadius !== null 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-xs' 
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-[9px]">
                📍 Menga yaqin ovqatlar
              </span>
              <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-black">
                {nearestFilterRadius !== null ? (nearestFilterRadius < 1 ? '500 m' : `${nearestFilterRadius} km`) : "Yoqish"}
              </span>
            </button>

            {nearestFilterRadius !== null && (
              <div className="flex gap-1 justify-between py-0.5" id="radius-selector-tabs">
                {[
                  { label: "500 m", value: 0.5 },
                  { label: "1 km", value: 1.0 },
                  { label: "3 km", value: 3.0 },
                  { label: "5 km", value: 5.0 }
                ].map((radiusOpt) => {
                  const isSelected = nearestFilterRadius === radiusOpt.value;
                  return (
                    <button
                      key={radiusOpt.value}
                      onClick={() => setNearestFilterRadius(radiusOpt.value)}
                      className={`flex-1 py-1 rounded-lg text-[9px] font-black border transition-colors cursor-pointer text-center ${
                        isSelected 
                        ? 'bg-[#0F5132] border-[#0F5132] text-white' 
                        : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {radiusOpt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Drawer scrollable restaurant check list */}
        <div className="flex-grow overflow-y-auto bg-slate-50/50 p-4 space-y-3" id="drawer-checklist">
          {filteredAndSortedRestaurants.length > 0 ? (
            filteredAndSortedRestaurants.map((res) => {
              const isSelected = selectedRest?.id === res.id;
              return (
                <div
                  key={res.id}
                  onClick={() => focusOnRestaurant(res)}
                  className={`p-3 rounded-xl border bg-white cursor-pointer transition-all flex gap-3 hover:shadow-xs ${
                    isSelected 
                    ? 'border-primary ring-1 ring-primary/10 shadow-sm' 
                    : 'border-slate-100'
                  }`}
                  id={`drawer-list-item-${res.id}`}
                >
                  <img 
                    src={res.coverImage} 
                    alt={res.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-lg object-cover bg-slate-100 border border-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 truncate font-display mb-0.5">{res.name}</h4>
                      <p className="text-[10px] text-slate-400 truncate mb-1">{res.address}</p>
                    </div>
                    
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500">
                      <span className="flex items-center text-amber-500 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500 mr-0.5 shrink-0" />
                        {res.rating}
                      </span>
                      <span className="font-extrabold text-[#0D6EFD]">📍 {formatDistance(res.calculatedDistance)}</span>
                      <span className="text-primary font-bold">{res.workingHours === '24/7' ? '24/7' : 'Ochiq'}</span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-8 text-center" id="drawer-not-found">
              <span className="text-2xl">🔍</span>
              <p className="text-xs font-bold text-slate-800 mt-2">Bunday maskan topilmadi</p>
              <p className="text-[10px] text-slate-400 max-w-[200px] mx-auto mt-1">Sarlavha qidiruv yoki masofa filtrini oʻzgartiring</p>
            </div>
          )}
        </div>
      </div>

      {/* 2. Map Canvas Stage Element */}
      <div 
        ref={mapContainerRef} 
        className="w-full h-full z-0 pointer-events-auto" 
        id="leaflet-canvas-container"
      />

      {/* Error handling popup for GPS permission */}
      {gpsError && (
        <div className="absolute top-4 right-4 z-20 max-w-sm bg-white/95 backdrop-blur-md border border-red-200 text-red-800 p-4 rounded-2xl shadow-2xl flex flex-col gap-2.5" id="gps-error-modal">
          <div className="flex items-start gap-2.5">
            <Info className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-red-950">GPS Joylashuv Xizmati</p>
              <p className="text-[11px] leading-relaxed text-red-700 font-medium mt-1">{gpsError}</p>
            </div>
          </div>
          <button
            onClick={requestGpsLocation}
            className="bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold py-1.5 px-3.5 rounded-xl self-end transition-all active:scale-95 cursor-pointer shadow-sm shadow-red-200"
          >
            Joylashuvni aniqlash
          </button>
        </div>
      )}

      {/* Floating GPS Location Button */}
      <button
        onClick={handleMyLocationClick}
        className="absolute bottom-[90px] right-[12px] sm:bottom-[70px] sm:right-[16px] md:bottom-[80px] md:right-[20px] z-40 w-12 h-12 bg-white/85 backdrop-blur-md text-primary hover:text-primary-hover rounded-full shadow-lg hover:shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-300 border border-slate-200/50 cursor-pointer"
        id="my-location-floating-btn"
        title="Mening joylashuvim"
      >
        <Locate className="w-6 h-6 stroke-[2.5]" />
        {isGpsActive && (
          <span className="absolute inset-0 rounded-full border-2 border-primary animate-ping opacity-30" style={{ animationDuration: '1.5s' }}></span>
        )}
      </button>

      {/* 3. Sliding Restaurant Details popup (Airbnb/Google maps style popup panel on map overlay) */}
      <AnimatePresence>
        {selectedRest && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 200 }}
            className="absolute bottom-6 left-4 right-4 md:left-[412px] md:right-auto z-10 max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col pointer-events-auto"
            id="map-detail-card"
          >
            {/* Image overlay heading with close button */}
            <div className="relative h-32 bg-slate-100 shrink-0" id="card-hero-header">
              <img 
                src={selectedRest.coverImage} 
                alt={selectedRest.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <button 
                onClick={() => setSelectedRest(null)}
                className="absolute top-2.5 right-2.5 p-1 bg-black/40 hover:bg-black/60 text-white rounded-full transition-all cursor-pointer backdrop-blur-xs"
                title="Yopish"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <span className="text-[9px] font-bold tracking-widest uppercase bg-primary/95 text-white py-0.5 px-2 rounded-md inline-block mb-1 shadow-sm">
                  {selectedRest.categories[0]}
                </span>
                <h3 className="text-sm font-extrabold font-display leading-tight truncate text-white uppercase tracking-tight">
                  {selectedRest.name}
                </h3>
              </div>
            </div>

            {/* Quick specifications body */}
            <div className="p-3.5 space-y-2.5" id="card-stat-body">
              <div className="flex items-center justify-between text-xs" id="card-stats-row">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <span className="flex items-center text-amber-500 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 mr-0.5" />
                    {selectedRest.rating}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">| 240+ sharhlar</span>
                </div>
                <span className="text-[11px] text-slate-700 font-bold bg-slate-50 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 border border-slate-100">
                  <Navigation className="w-3 h-3 text-slate-400" />
                  📍 {formatDistance(selectedRestCalculatedDistance)}
                </span>
              </div>

              {/* Business Address */}
              <div className="flex items-start gap-1.5 text-xs text-slate-600 bg-slate-50/50 p-2 rounded-xl border border-slate-100" id="card-address-block">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span className="leading-tight">{selectedRest.address}</span>
              </div>

              {/* Delivery and Business Lunch badges */}
              <div className="grid grid-cols-2 gap-2 text-[11px]" id="card-badges-grid font-bold">
                <div className={`p-1.5 rounded-xl border flex items-center justify-center gap-1 font-bold ${
                  selectedRest.hasDelivery 
                    ? 'bg-emerald-50/60 border-emerald-100 text-emerald-850' 
                    : 'bg-rose-50/40 border-rose-100 text-rose-700'
                }`}>
                  {selectedRest.hasDelivery ? (
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  )}
                  <span className="truncate">Yetkazib berish</span>
                </div>
                <div className={`p-1.5 rounded-xl border flex items-center justify-center gap-1 font-bold ${
                  selectedRest.hasBusinessLunch 
                    ? 'bg-indigo-50/60 border-indigo-100 text-indigo-850' 
                    : 'bg-rose-50/40 border-rose-100 text-rose-700'
                }`}>
                  {selectedRest.hasBusinessLunch ? (
                    <CheckCircle className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  )}
                  <span className="truncate">Biznes tushlik</span>
                </div>
              </div>

              {/* List of 3 available featured foods */}
              <div className="border-t border-slate-100 pt-2.5" id="card-foods-section">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider block mb-1">Sara taomlar:</span>
                <div className="flex flex-col gap-1" id="card-foods-list">
                  {selectedRest.foods.map((food) => (
                    <div key={food.id} className="flex justify-between items-center text-xs p-1 rounded-lg hover:bg-slate-50">
                      <span className="text-slate-800 font-semibold truncate leading-tight max-w-[200px]">{food.name}</span>
                      <span className="text-[#0F5132] font-black shrink-0">{food.price.toLocaleString('uz-UZ')} soʻm</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Main Actions: Contact & Directions */}
              <div className="grid grid-cols-2 gap-2 pt-1" id="card-action-links">
                <a
                  href={`tel:${selectedRest.phone || '+998 71 200-3000'}`}
                  className="py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1 border border-slate-200"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>Qoʻngʻiroq</span>
                </a>
                <button
                  onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${selectedRest.lat},${selectedRest.lng}`, '_blank')}
                  className="py-2 bg-[#0F5132] hover:bg-[#12613b] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5 text-white shrink-0" />
                  <span>Yoʻnalish</span>
                </button>
              </div>

              {/* Action Button to visit store page */}
              <button
                onClick={() => onSelectRestaurant(selectedRest.id)}
                className="w-full mt-1.5 py-2 bg-primary/10 hover:bg-primary/20 text-primary hover:text-primary-hover text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                id="panel-visit-details-btn"
              >
                <span>Tushunarli Menuni Koʻrish</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

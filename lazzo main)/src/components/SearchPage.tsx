import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Search, 
  Flame, 
  MapPin, 
  Star, 
  Heart, 
  SlidersHorizontal, 
  Check, 
  X, 
  Compass,
  DollarSign,
  AlertCircle,
  Eye,
  Share2
} from 'lucide-react';
import { FoodItem, FilterState, Restaurant } from '../types';
import { FOODS_DATA, FOOD_CATEGORIES_DATA, RESTAURANTS_DATA } from '../data';
import { motion, AnimatePresence } from 'motion/react';
import { getDistanceInKm, formatDistance } from '../utils/geo';

interface SearchPageProps {
  favorites: string[];
  onToggleFavorite: (foodId: string) => void;
  onSelectRestaurant: (restaurantId: string) => void;
  userCoords: { lat: number; lng: number };
  isGpsActive: boolean;
  gpsError: string | null;
  requestGpsLocation: () => void;
}

export default function SearchPage({ 
  favorites, 
  onToggleFavorite,
  onSelectRestaurant,
  userCoords,
  isGpsActive,
  gpsError,
  requestGpsLocation
}: SearchPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBudget, setSelectedBudget] = useState<'barchasi' | 'arzon' | 'oʻrtacha' | 'premium'>('barchasi');
  const [maxDistance, setMaxDistance] = useState<number>(10); // Extend default range to 10 km
  const [minRating, setMinRating] = useState<number>(0); // 0 means all
  const [selectedCategory, setSelectedCategory] = useState<string>('barchasi');
  const [isHalol, setIsHalol] = useState<boolean>(false);
  const [is24_7, setIs24_7] = useState<boolean>(false);
  
  // Mobile filter panel visibility
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

  // Helper mapping for restaurant stats
  const restaurantMap = useMemo(() => {
    const map = new Map<string, Restaurant>();
    RESTAURANTS_DATA.forEach(r => map.set(r.id, r));
    return map;
  }, []);

  // Filter logic
  const filteredFoods = useMemo(() => {
    const list = FOODS_DATA.map(food => {
      const rest = restaurantMap.get(food.restaurantId);
      if (!rest) return null;
      const calculatedDistance = getDistanceInKm(userCoords.lat, userCoords.lng, rest.lat, rest.lng);
      return {
        ...food,
        calculatedDistance
      };
    }).filter(Boolean) as (FoodItem & { calculatedDistance: number })[];

    const filtered = list.filter(food => {
      const rest = restaurantMap.get(food.restaurantId);
      if (!rest) return false;

      // 1. Text Search query (matches food name, description, category, or restaurant name)
      const query = searchQuery.toLowerCase().trim();
      if (query) {
        const matchName = food.name.toLowerCase().includes(query);
        const matchDesc = food.description.toLowerCase().includes(query);
        const matchCategory = food.category.toLowerCase().includes(query);
        const matchRestaurant = food.restaurantName.toLowerCase().includes(query);
        if (!matchName && !matchDesc && !matchCategory && !matchRestaurant) {
          return false;
        }
      }

      // 2. Budget filter
      if (selectedBudget !== 'barchasi') {
        const mappedBudget = selectedBudget === 'oʻrtacha' ? 'oʻrtacha' : selectedBudget;
        if (rest.budget !== mappedBudget) return false;
      }

      // 3. Category selector
      if (selectedCategory !== 'barchasi') {
        const matchesCat = food.category.toLowerCase().includes(selectedCategory.toLowerCase()) || 
                           food.name.toLowerCase().includes(selectedCategory.toLowerCase()) || 
                           rest.categories.some(c => c.toLowerCase().includes(selectedCategory.toLowerCase()));
        if (!matchesCat) return false;
      }

      // 4. Distance filter
      if (food.calculatedDistance > maxDistance) return false;

      // 5. Rating filter
      if (minRating > 0 && food.rating < minRating) return false;

      // 6. Halol filter
      if (isHalol && !food.isHalol) return false;

      // 7. 24/7 filter
      if (is24_7 && !rest.is24_7) return false;

      return true;
    });

    // Sort closest first!
    return filtered.sort((a, b) => a.calculatedDistance - b.calculatedDistance);
  }, [searchQuery, selectedBudget, maxDistance, minRating, selectedCategory, isHalol, is24_7, restaurantMap, userCoords]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedBudget('barchasi');
    setMaxDistance(10);
    setMinRating(0);
    setSelectedCategory('barchasi');
    setIsHalol(false);
    setIs24_7(false);
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedBudget !== 'barchasi') count++;
    if (maxDistance !== 5) count++;
    if (minRating > 0) count++;
    if (isHalol) count++;
    if (is24_7) count++;
    return count;
  }, [selectedBudget, maxDistance, minRating, isHalol, is24_7]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 pb-24 md:pb-12" id="search-page-container">
      {/* 1. Header Row - Exactly matching layout and text */}
      <div className="flex md:flex-row flex-col md:items-center justify-between gap-4 mb-6" id="search-intro">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight font-display">
            Laziz taomlarni <span className="text-primary font-black">kashf qiling</span>
          </h1>
          <p className="text-slate-450 text-sm mt-1 font-semibold leading-relaxed">
            Toshkentdagi eng sara restoran va lazzatli taomlar sizgacha bo'lgan masofada!
          </p>
        </div>
        <div className="bg-emerald-50/80 border border-emerald-100 px-4 py-2 rounded-full flex items-center gap-2 text-primary font-extrabold text-xs shrink-0 w-fit shadow-xs">
          <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
          <span>Toshkent, O'zbekiston</span>
        </div>
      </div>

      {/* 2. Search box row */}
      <div className="sticky top-14 md:top-[88px] z-30 bg-[#F8F9FA]/95 backdrop-blur-md py-3 mb-6 transition-all" id="search-sticky-header">
        <div className="flex gap-4 items-center" id="search-bar-row">
          <div className="relative flex-1" id="search-input-wrapper">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-5 h-5 text-slate-400" />
            </span>
            <input 
              id="food-search-input"
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ovqat, restoran yoki kafe qidiring..."
              className="w-full pl-12 pr-10 py-4 bg-white border-0 focus:outline-none focus:ring-2 focus:ring-[#198754]/20 rounded-2xl text-slate-800 card-shadow transition-all placeholder:text-slate-450 font-medium text-sm md:text-base outline-none"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                title="Qidiruvni tozalash"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <button 
            id="filter-trigger-btn"
            onClick={() => setIsFilterPanelOpen(true)}
            className="px-5 py-4 bg-white border border-slate-200/60 rounded-2xl flex items-center justify-center gap-2 cursor-pointer text-slate-700 hover:bg-slate-50 font-bold text-sm shadow-xs transition-all shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            <span>Filtrlar</span>
            {activeFiltersCount > 0 && (
              <span className="bg-primary text-white rounded-full w-5 h-5 flex items-center justify-center text-xs ml-0.5 font-black">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* 3. Horizontal Categories Pills Scroll list */}
        <div className="flex items-center gap-2 overflow-x-auto py-3.5 shrink-0 no-scrollbar scroll-smooth mt-3 -mx-4 px-4 md:mx-0 md:px-0" id="fast-categories">
          {FOOD_CATEGORIES_DATA.map((cat) => {
            const isSelected = selectedCategory.toLowerCase() === cat.id.toLowerCase();
            return (
              <button
                key={cat.id}
                id={`cat-pill-${cat.id}`}
                onClick={() => setSelectedCategory(isSelected ? 'barchasi' : cat.id)}
                className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap cursor-pointer transition-all shrink-0 ${
                  isSelected 
                  ? 'bg-primary text-white shadow-md' 
                  : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

      </div>

      {/* 4. "Taom takliflari" Title area with Count Badge */}
      <div className="flex items-center gap-2.5 mb-6" id="offers-header-stripe">
        <h2 className="text-xl font-bold font-display text-slate-900">Taom takliflari</h2>
        <span className="px-2.5 py-0.5 bg-slate-150 text-slate-500 rounded-full text-xs font-extrabold">
          {filteredFoods.length} taom
        </span>
      </div>

      {/* 5. Main Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="search-grid">
        <AnimatePresence mode="popLayout">
          {filteredFoods.length > 0 ? (
            filteredFoods.map((food) => {
              const isFavorite = favorites.includes(food.id);
              // Second card "Devzira" is "Tugagan", others are "Mavjud"
              const isMavjud = !food.name.toLowerCase().includes('devzira');
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  key={food.id}
                  id={`food-card-${food.id}`}
                  className="bg-white rounded-lazzo overflow-hidden card-shadow relative group border border-slate-100 transition-all flex flex-col h-full"
                >
                  {/* Image and badges segment */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100 shrink-0" id={`food-img-container-${food.id}`}>
                    <img 
                      src={food.image} 
                      alt={food.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-550"
                    />
                    
                    {/* Floating Left: ✓ HALOL and deal banners */}
                    <div className="absolute top-3 left-3 flex gap-1.5 flex-col items-start" id="food-badges">
                      {food.isHalol && (
                        <span className="bg-[#0f5132]/95 backdrop-blur-xs text-white text-[10px] font-extrabold px-2.5 py-1 rounded-md tracking-wide flex items-center gap-0.5 shadow-sm uppercase">
                          ✓ Halol
                        </span>
                      )}
                      
                      {food.originalPrice && (
                        <span className="bg-orange-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider flex items-center gap-0.5 shadow-xs">
                          🔥 Hot Deal
                        </span>
                      )}
                    </div>

                    {/* Floating Right: Share & Circle Favorite Buttons */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10" id={`actions-${food.id}`}>
                      <button 
                        className="w-9 h-9 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-slate-500 hover:text-slate-950 hover:bg-white shadow-sm transition-transform active:scale-95"
                        title="Ulashish"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button
                        id={`fav-btn-${food.id}`}
                        onClick={() => onToggleFavorite(food.id)}
                        className="w-9 h-9 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 shadow-sm transition-all active:scale-95"
                        title={isFavorite ? "Sevimlilardan oʻchirish" : "Sevimlilarga qoʻshish"}
                      >
                        <Heart className={`w-4 h-4 transition-transform ${isFavorite ? 'fill-rose-500 text-rose-500 scale-110' : 'text-slate-400'}`} />
                      </button>
                    </div>
                  </div>

                  {/* Food Card Body details */}
                  <div className="p-4 flex flex-col flex-grow justify-between" id={`food-body-${food.id}`}>
                    <div className="mb-4">
                      {/* Name & Rating Row */}
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <h3 className="font-extrabold text-slate-950 font-display text-lg tracking-tight group-hover:text-primary transition-colors cursor-pointer leading-tight truncate" id={`food-title-${food.id}`}>
                          {food.name}
                        </h3>
                        <span className="flex items-center gap-0.5 text-sm font-extrabold text-amber-500 whitespace-nowrap sr-only-not">
                          ⭐ {food.rating}
                        </span>
                      </div>

                      {/* Restoran & Status indicator */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <button 
                          onClick={() => onSelectRestaurant(food.restaurantId)}
                          className="text-[#198754] hover:text-primary font-bold text-xs hover:underline transition-all cursor-pointer text-left truncate"
                          id={`restaurant-link-${food.id}`}
                        >
                          {food.restaurantName}
                        </button>
                        
                        {/* Status capsule matching screenshot */}
                        {isMavjud ? (
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-100/60 px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide uppercase whitespace-nowrap flex items-center gap-1 shrink-0">
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                            Mavjud
                          </span>
                        ) : (
                          <span className="bg-red-50 text-red-600 border border-red-100/60 px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide uppercase whitespace-nowrap flex items-center gap-1 shrink-0">
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                            Tugagan
                          </span>
                        )}
                      </div>

                      {/* Distance Locator / Address Line */}
                      <div className="text-[11px] text-slate-400 font-bold mb-3 truncate flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Toshkent sh., Yunusobod tumani, Iftixor ko'chasi, 1-uy (Toshkent Markazi)</span>
                      </div>

                      <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">
                        {food.description}
                      </p>
                    </div>

                    {/* Specifications badges line exactly like screenshot */}
                    <div className="flex items-center gap-3 text-[10px] text-slate-400 font-extrabold uppercase tracking-widest border-t border-slate-100 pt-3 mb-4" id={`food-specs-${food.id}`}>
                      <span className="font-extrabold text-[#0D6EFD]">📍 {formatDistance(food.calculatedDistance)}</span>
                      <span>🔥 {food.calories} KCAL</span>
                      <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-extrabold text-[9px] uppercase tracking-wide shrink-0">
                        {food.category}
                      </span>
                    </div>

                    {/* Bottom row with Price and visual view eye button */}
                    <div className="flex items-center justify-between mt-auto gap-4">
                      <div className="space-y-0.5">
                        {food.originalPrice ? (
                          <div className="flex items-center gap-1.5">
                            <p className="text-[#0F5132] font-black text-lg">
                              {food.price.toLocaleString('uz-UZ')} so'm
                            </p>
                            <p className="text-slate-300 line-through text-xs font-bold font-mono">
                              {food.originalPrice.toLocaleString('uz-UZ')}
                            </p>
                          </div>
                        ) : (
                          <p className="text-[#0F5132] font-black text-lg">
                            {food.price.toLocaleString('uz-UZ')} so'm
                          </p>
                        )}
                      </div>

                      <button 
                        onClick={() => onSelectRestaurant(food.restaurantId)}
                        className="bg-slate-100 hover:bg-[#0F5132] hover:text-white text-slate-700 px-4 py-2 rounded-xl flex items-center gap-1.5 text-xs font-extrabold cursor-pointer transition-all active:scale-95 shrink-0"
                        id={`view-btn-${food.id}`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ko'rish</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="col-span-full py-16 flex flex-col items-center justify-center text-center bg-white rounded-card border border-slate-100 p-8 shadow-sm" id="no-search-results">
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-primary mb-4 animate-bounce">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2 font-display">Biron bir taom topilmadi</h3>
              <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
                Siz tanlagan filtrlarga yoki qidiruv soʻroviga mos taom topilmadi. Saralash mezonlarini oʻzgartirib koʻring.
              </p>
              <button 
                id="reset-filter-btn"
                onClick={resetFilters}
                className="px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-hover transition-colors"
              >
                Filtrlarni tiklash
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Slide-over/Modal Filter Panel for clean UI on mobile and desktop */}
      <AnimatePresence>
        {isFilterPanelOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden flex justify-end" id="filter-modal-backdrop">
            {/* Backdrop overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterPanelOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />

            {/* Sidebar drawer panel */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10"
              id="filter-drawer-body"
            >
              {/* Filter panel header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-bold text-slate-900 font-display">Saralash mezonlari</h3>
                </div>
                <button 
                  onClick={() => setIsFilterPanelOpen(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Filter Options */}
              <div className="flex-grow overflow-y-auto p-6 space-y-6">
                
                {/* 1. Budget Filter */}
                <div className="space-y-2.5">
                  <label className="text-sm font-bold text-slate-900 tracking-tight">Byudjet rejalari</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'barchasi', label: 'Barchasi', icon: null },
                      { id: 'arzon', label: 'Arzon', icon: '💸' },
                      { id: 'oʻrtacha', label: 'Oʻrtacha', icon: '💰' },
                      { id: 'premium', label: 'Premium', icon: '✨' }
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        onClick={() => setSelectedBudget(btn.id as any)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer text-center flex items-center justify-center gap-1.5 transition-all ${
                          selectedBudget === btn.id 
                          ? 'border-primary bg-primary/5 text-primary' 
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span>{btn.icon}</span>
                        <span>{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Distance range slider */}
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-sm">
                    <label className="font-bold text-slate-900 tracking-tight">Maksimal masofa</label>
                    <span className="font-semibold text-primary">{maxDistance} km gacha</span>
                  </div>
                  <input 
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={maxDistance}
                    onChange={(e) => setMaxDistance(parseFloat(e.target.value))}
                    className="w-full accent-primary h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                    <span>1 km</span>
                    <span>5 km</span>
                    <span>10 km</span>
                  </div>
                </div>

                {/* 3. Rating selector */}
                <div className="space-y-2.5">
                  <label className="text-sm font-bold text-slate-900 tracking-tight">Xaridorlar reytingi</label>
                  <div className="flex flex-col gap-2">
                    {[
                      { id: 0, label: 'Cheklovsiz (Barcha reytinglar)' },
                      { id: 4.8, label: '⭐ 4.8 va undan yuqori (Eng zoʻrlari)' },
                      { id: 4.5, label: '⭐ 4.5 va undan yuqori' },
                      { id: 4.0, label: '⭐ 4.0 va undan yuqori' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setMinRating(opt.id)}
                        className={`py-2 px-3 text-left text-xs font-semibold rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          minRating === opt.id 
                          ? 'border-primary bg-primary/5 text-primary' 
                          : 'border-slate-100 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {minRating === opt.id && <Check className="w-4 h-4 text-primary" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Toggles for Halol and 24-7 */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-900">Halol taomlar</span>
                      <span className="text-[10px] text-slate-400">Faqat halol tushunchali taomlarni koʻrsatish</span>
                    </div>
                    <button 
                      onClick={() => setIsHalol(!isHalol)}
                      className={`w-11 h-6 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${isHalol ? 'bg-primary' : 'bg-slate-200'}`}
                    >
                      <span className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${isHalol ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-900">24/7 ish rejimi</span>
                      <span className="text-[10px] text-slate-400">Kun-u tun ochiq boʻlgan restoranlar taomlari</span>
                    </div>
                    <button 
                      onClick={() => setIs24_7(!is24_7)}
                      className={`w-11 h-6 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${is24_7 ? 'bg-primary' : 'bg-slate-200'}`}
                    >
                      <span className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${is24_7 ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>

              </div>

              {/* Bottom Apply/Reset filter actions */}
              <div className="p-6 border-t border-slate-100 grid grid-cols-2 gap-4 shrink-0 bg-slate-50">
                <button
                  onClick={resetFilters}
                  className="py-3 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer text-center transition-colors"
                >
                  Filtrlarni tozalash
                </button>
                <button
                  onClick={() => setIsFilterPanelOpen(false)}
                  className="py-3 px-4 rounded-xl bg-primary hover:bg-primary-hover text-sm font-semibold text-white cursor-pointer text-center transition-all shadow-sm"
                >
                  Qoʻllash
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

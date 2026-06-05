import React, { useState, useMemo } from 'react';
import { Restaurant, FoodItem, Review } from '../types';
import { RESTAURANTS_DATA, MOCK_REVIEWS_POOL } from '../data';
import { 
  Star, 
  MapPin, 
  Clock, 
  Heart, 
  ChevronLeft, 
  Compass, 
  UtensilsCrossed, 
  Tag, 
  ThumbsUp, 
  Flame, 
  MessageSquare,
  Sparkles,
  Search,
  CheckCircle,
  X,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getDistanceInKm, formatDistance } from '../utils/geo';

interface RestaurantsPageProps {
  selectedRestaurantId: string | null;
  setSelectedRestaurantId: (id: string | null) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  savedRestaurants: string[];
  onToggleSaveRestaurant: (id: string) => void;
  userCoords: { lat: number; lng: number };
  isGpsActive: boolean;
  gpsError: string | null;
  requestGpsLocation: () => void;
}

export default function RestaurantsPage({
  selectedRestaurantId,
  setSelectedRestaurantId,
  favorites,
  onToggleFavorite,
  savedRestaurants,
  onToggleSaveRestaurant,
  userCoords,
  isGpsActive,
  gpsError,
  requestGpsLocation
}: RestaurantsPageProps) {
  const [resSearchQuery, setResSearchQuery] = useState('');
  const [activeMenuCategory, setActiveMenuCategory] = useState<string>('barchasi');
  
  // Modal states for customer reviews context
  const [activeReviewItem, setActiveReviewItem] = useState<FoodItem | null>(null);

  // Filter and sort restaurants based on active gps location
  const filteredRestaurants = useMemo(() => {
    const list = RESTAURANTS_DATA.map(res => {
      const calculatedDistance = getDistanceInKm(userCoords.lat, userCoords.lng, res.lat, res.lng);
      return {
        ...res,
        calculatedDistance
      };
    });

    const filtered = list.filter(res => {
      const matchSearch = res.name.toLowerCase().includes(resSearchQuery.toLowerCase()) || 
                          res.categories.some(c => c.toLowerCase().includes(resSearchQuery.toLowerCase())) ||
                          res.address.toLowerCase().includes(resSearchQuery.toLowerCase());
      return matchSearch;
    });

    // Always sort by physical closeness first!
    return filtered.sort((a, b) => a.calculatedDistance - b.calculatedDistance);
  }, [resSearchQuery, userCoords]);

  // Current active restaurant for details drill-down with dynamic distances
  const activeRestaurant = useMemo(() => {
    if (!selectedRestaurantId) return null;
    const found = RESTAURANTS_DATA.find(r => r.id === selectedRestaurantId);
    if (!found) return null;
    return {
      ...found,
      calculatedDistance: getDistanceInKm(userCoords.lat, userCoords.lng, found.lat, found.lng)
    };
  }, [selectedRestaurantId, userCoords]);

  // Menu items of active restaurant, optionally filtered by category
  const filteredMenuItems = useMemo(() => {
    if (!activeRestaurant) return [];
    if (activeMenuCategory === 'barchasi') return activeRestaurant.foods;
    return activeRestaurant.foods.filter(food => 
      food.category.toLowerCase().includes(activeMenuCategory.toLowerCase())
    );
  }, [activeRestaurant, activeMenuCategory]);

  // Menu categories list of the active restaurant
  const activeResCategories = useMemo(() => {
    if (!activeRestaurant) return [];
    const cats = new Set<string>();
    activeRestaurant.foods.forEach(f => cats.add(f.category));
    return ['barchasi', ...Array.from(cats)];
  }, [activeRestaurant]);

  // Main Page View (if no restaurant selected)
  if (!activeRestaurant) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-12" id="restaurants-main-view">
        {/* Page title space */}
        <div className="mb-8" id="restaurants-header">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight font-display mb-2">
            Mashhur <span className="text-primary font-bold">restoranlar</span>
          </h1>
          <p className="text-slate-500 text-sm md:text-base">
            Oʻz hududingizdagi eng reytingi baland oshxonalar, kafelar va fast-food nuqtalari.
          </p>
        </div>

        {/* Search bar inside Restaurants container */}
        <div className="relative mb-8 max-w-xl" id="restaurants-search-row">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input 
            type="text" 
            placeholder="Restoran nomi yoki oshxona turi boʻyicha qidirish..."
            value={resSearchQuery}
            onChange={(e) => setResSearchQuery(e.target.value)}
            className="w-full pl-12 pr-10 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary text-slate-800 shadow-xs transition-all text-sm md:text-base"
          />
          {resSearchQuery && (
            <button 
              onClick={() => setResSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Restaurants grid list */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="restaurants-cards-grid">
          <AnimatePresence mode="popLayout">
            {filteredRestaurants.length > 0 ? (
              filteredRestaurants.map((res) => {
                const isSaved = savedRestaurants.includes(res.id);
                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    key={res.id}
                    id={`restaurant-card-${res.id}`}
                    onClick={() => {
                      setSelectedRestaurantId(res.id);
                      setActiveMenuCategory('barchasi');
                    }}
                    className="bg-white rounded-card overflow-hidden shadow-sm hover:shadow-md border border-slate-100 transition-all cursor-pointer flex flex-col group"
                  >
                    {/* Cover image banner */}
                    <div className="relative h-48 md:h-52 bg-slate-100" id={`res-cover-wrapper-${res.id}`}>
                      <img 
                        src={res.coverImage} 
                        alt={res.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                      
                      {/* Brand Logo floating element */}
                      <div className="absolute bottom-4 left-4 flex items-center gap-3" id={`res-branding-${res.id}`}>
                        <img 
                          src={res.logo} 
                          alt={res.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover bg-white ring-2 ring-white/20 shadow-md shrink-0"
                        />
                        <div className="text-white drop-shadow-sm">
                          <h3 className="font-bold text-base md:text-lg font-display truncate max-w-[200px] text-white">
                            {res.name}
                          </h3>
                          <span className="text-[11px] text-emerald-100 font-semibold block capitalize">
                            💸 {res.budget} • {res.categories[0]}
                          </span>
                        </div>
                      </div>

                      {/* Save/Favorite Restaurant overlay button */}
                      <button
                        id={`bookmark-btn-${res.id}`}
                        onClick={(e) => {
                          e.stopPropagation(); // prevent card click
                          onToggleSaveRestaurant(res.id);
                        }}
                        className="absolute top-4 right-4 p-2.5 bg-white/95 rounded-full shadow-md text-slate-700 hover:text-red-500 transition-all active:scale-95 cursor-pointer hover:bg-white"
                        title={isSaved ? "Hifz etilganlardan oʻchirish" : "Restoranni saqlab qoʻyish"}
                      >
                        <Heart className={`w-4.5 h-4.5 transition-colors ${isSaved ? 'fill-red-500 text-red-500 scale-105' : ''}`} />
                      </button>

                      {/* Operational hours badge */}
                      <span className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm text-white px-2.5 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase flex items-center gap-1 shadow-sm">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        {res.workingHours === '24/7' ? '24/7 OCHIQ' : res.workingHours}
                      </span>
                    </div>

                    {/* Bottom specifications */}
                    <div className="p-4 flex items-center justify-between border-t border-slate-50 text-xs text-slate-500 font-medium" id={`res-footer-${res.id}`}>
                      <div className="flex items-center gap-1 text-slate-600 font-semibold bg-slate-50 px-2 py-1 rounded-lg">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                        <span className="text-slate-800 font-bold">{res.rating}</span>
                        <span className="text-slate-400 text-[10px]">({res.foods.length} ta taom)</span>
                      </div>
                      
                      <span className="flex items-center gap-1 text-[#0D6EFD] font-extrabold bg-blue-50/50 px-2.5 py-1 rounded-lg">
                        <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        {formatDistance(res.calculatedDistance)}
                      </span>

                      {res.isHalol && (
                        <span className="bg-emerald-50 text-primary border border-emerald-100 rounded-md font-bold px-2 py-0.5 text-[10px] uppercase shrink-0">
                          Halol
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="col-span-full py-16 text-center bg-white rounded-card border border-slate-100  p-8 shadow-sm">
                <span className="text-4xl">🏨</span>
                <h3 className="text-lg font-bold text-slate-900 mt-4 mb-2 font-display">Siz qidirgan restoran topilmadi</h3>
                <p className="text-slate-400 text-xs max-w-sm mx-auto mb-6">
                  Oshxona nomini qayta tekshiring yoki soʻrovni soddalashtirib koʻring.
                </p>
                <button 
                  onClick={() => setResSearchQuery('')}
                  className="px-5 py-2 bg-primary text-white text-xs font-semibold rounded-xl hover:bg-primary-hover transition-colors"
                >
                  Qidiruvni tozalash
                </button>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // Restaurant Detail Sub-View (Deep Link)
  const isResSaved = savedRestaurants.includes(activeRestaurant.id);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-12" id="restaurant-detail-view">
      {/* Back button link */}
      <button
        onClick={() => {
          setSelectedRestaurantId(null);
          setActiveMenuCategory('barchasi');
        }}
        className="mb-6 py-2 px-4 bg-white border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl flex items-center gap-1 px-3 py-2 cursor-pointer shadow-xs hover:bg-slate-50 transition-colors"
        id="detail-back-btn"
      >
        <ChevronLeft className="w-4 h-4 text-slate-400 shrink-0" />
        <span>Restoranlar roʻyxatiga qaytish</span>
      </button>

      {/* Hero Banner Area */}
      <div className="relative rounded-3xl overflow-hidden shadow-md border border-slate-100 bg-slate-50 mb-8" id="detail-hero-banner">
        {/* Large cover wallpaper */}
        <div className="h-60 sm:h-72 lg:h-80" id="detail-hero-img-container">
          <img 
            src={activeRestaurant.coverImage} 
            alt={activeRestaurant.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
        </div>

        {/* Logo overlays and profile specifics */}
        <div className="absolute bottom-6 left-6 right-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 text-white" id="detail-hero-content">
          <div className="flex items-center gap-4">
            <img 
              src={activeRestaurant.logo} 
              alt={activeRestaurant.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-1 shadow-xl shrink-0 object-cover"
            />
            <div className="space-y-1.5 drop-shadow-sm">
              <span className="bg-primary hover:bg-primary-hover px-2.5 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider inline-block">
                {activeRestaurant.categories[0]}
              </span>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black font-display text-white">
                {activeRestaurant.name}
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-200 flex items-center gap-1 font-medium">
                <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span>{activeRestaurant.address}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0" id="detail-hero-buttons">
            {/* Save Button */}
            <button
              onClick={() => onToggleSaveRestaurant(activeRestaurant.id)}
              className={`p-2.5 rounded-xl border font-bold text-xs flex items-center gap-2 cursor-pointer transition-all ${
                isResSaved 
                ? 'bg-red-500 text-white border-red-500' 
                : 'bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white border-white/20'
              }`}
            >
              <Heart className={`w-4 h-4 ${isResSaved ? 'fill-white text-white' : ''}`} />
              <span className="hidden sm:inline">{isResSaved ? 'Saqlangan' : 'Saqlash'}</span>
            </button>
            
            {/* Operational status pill */}
            <span className="bg-[#198754] text-white px-3.5 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase inline-flex items-center gap-1.5 shadow-sm">
              <Clock className="w-4 h-4 shrink-0 text-emerald-200" />
              {activeRestaurant.workingHours === '24/7' ? '24/7 Ochiq' : activeRestaurant.workingHours}
            </span>
          </div>
        </div>
      </div>

      {/* Description and metadata cards row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8" id="detail-metadata-cards">
        <div className="lg:col-span-2 space-y-3 bg-white border border-slate-100 p-5 rounded-2xl shadow-xs" id="detail-card-about">
          <h3 className="text-sm font-extrabold uppercase text-slate-400 tracking-wider">Muassasa haqida</h3>
          <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">{activeRestaurant.description}</p>
        </div>
        
        <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs space-y-3.5 h-fit" id="detail-card-metrics">
          <h3 className="text-sm font-extrabold uppercase text-slate-400 tracking-wider">Koʻrsatkichlar</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl">
              <span className="text-[10px] text-slate-400 font-bold block">REYTING SIFATI</span>
              <span className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-1 text-amber-500">
                ⭐ {activeRestaurant.rating}
              </span>
            </div>
            <div className="space-y-1 bg-slate-50 p-2.5 rounded-xl">
              <span className="text-[10px] text-slate-400 font-bold block">TEJAMKORLIK</span>
              <span className="text-xs sm:text-sm font-extrabold text-[#198754] block uppercase">
                💸 {activeRestaurant.budget}
              </span>
            </div>
            <div className="space-y-1 bg-blue-50/55 p-2.5 rounded-xl col-span-2 flex items-center justify-between border border-blue-100/50">
              <div>
                <span className="text-[10px] text-[#0D6EFD] font-extrabold block">MASOFA (SIZGACHA)</span>
                <span className="text-xs sm:text-sm font-black text-blue-800">
                  📍 {formatDistance(activeRestaurant.calculatedDistance)}
                </span>
              </div>
              <span className="text-[9px] bg-blue-500 text-white px-2 py-0.5 rounded-md font-black uppercase tracking-wider">
                Yaqin-Atrof
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Categories Pills filtering for detail section */}
      <div className="sticky top-14 md:top-16 z-30 bg-[#F8F9FA]/90 backdrop-blur-md py-4 border-b border-slate-200/60 mb-6 flex items-center justify-between gap-4" id="detail-sticky-menu-nav">
        <div className="flex items-center gap-2 overflow-x-auto shrink-0 scrollbar-none scroll-smooth" id="detail-menu-cats">
          <span className="text-xs font-bold text-slate-400 mr-2 hidden sm:inline uppercase tracking-wider">Kategoriyalar:</span>
          {activeResCategories.map((catName) => {
            const isSel = activeMenuCategory.toLowerCase() === catName.toLowerCase();
            return (
              <button
                key={catName}
                onClick={() => setActiveMenuCategory(catName)}
                className={`py-2 px-4 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors border ${
                  isSel 
                  ? 'bg-primary border-primary text-white shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                {catName === 'barchasi' ? 'Barchasi (Menu)' : catName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Foods cards grid inside detail section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="detail-menu-grid">
        <AnimatePresence mode="popLayout">
          {filteredMenuItems.map((food) => {
            const isFav = favorites.includes(food.id);
            return (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25 }}
                key={food.id}
                id={`menu-card-${food.id}`}
                className="bg-white rounded-card overflow-hidden shadow-sm hover:shadow-md border border-slate-100 flex flex-col group relative"
              >
                {/* Food Image */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-50 shrink-0" id={`menu-card-img-${food.id}`}>
                  <img 
                    src={food.image} 
                    alt={food.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <button
                    onClick={() => onToggleFavorite(food.id)}
                    className="absolute top-2.5 right-2.5 p-2 bg-white/90 text-slate-700 hover:text-red-500 rounded-full shadow-sm z-10 transition-transform active:scale-95"
                    title="Sevimlilarga qoʻshish"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-red-500 text-red-500 scale-105' : ''}`} />
                  </button>

                  {/* Kaloriya badge overlay */}
                  <span className="absolute bottom-2.5 left-2.5 bg-black/60 text-white text-[10px] font-bold px-2 py-1 backdrop-blur-xs rounded-md shadow-sm">
                    🔥 {food.calories} kcal
                  </span>
                </div>

                {/* Info block */}
                <div className="p-4 flex-grow flex flex-col justify-between" id={`menu-card-body-${food.id}`}>
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <h4 className="font-extrabold text-slate-900 group-hover:text-primary transition-colors font-display text-base leading-snug">
                        {food.name}
                      </h4>
                      <div className="flex items-center text-xs font-bold text-amber-500 bg-amber-50 py-0.5 px-2 rounded-md shrink-0">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 mr-0.5 shrink-0" />
                        <span>{food.rating}</span>
                      </div>
                    </div>

                    <p className="text-slate-500 text-xs line-clamp-3 leading-relaxed mb-4">
                      {food.description}
                    </p>
                  </div>

                  {/* Price tag + Action Review trigger buttons row */}
                  <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-2" id={`menu-card-action-row-${food.id}`}>
                    <span className="text-primary font-black text-sm pr-1">
                      {food.price.toLocaleString('uz-UZ')} soʻm
                    </span>

                    {/* Interactive Mock customer feedback trigger trigger buttons resembling premium review drawers */}
                    <button
                      id={`review-trigger-${food.id}`}
                      onClick={() => setActiveReviewItem(food)}
                      className="py-1.5 px-3 rounded-lg bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-all text-[11px] font-bold text-slate-600 flex items-center gap-1 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                      <span>{Math.floor(food.rating * 5 + 3)} sharh</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Sliding Food Items review overview drawer triggerable from detail cards */}
      <AnimatePresence>
        {activeReviewItem && (
          <div className="fixed inset-0 z-50 overflow-hidden flex justify-center items-center p-4 bg-black/60 backdrop-blur-xs" id="review-modal-backing">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
              id="review-modal-card"
            >
              {/* Image banner heading of review popup */}
              <div className="relative h-28 bg-slate-100 shrink-0" id="review-banner">
                <img 
                  src={activeReviewItem.image} 
                  alt={activeReviewItem.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <button 
                  onClick={() => setActiveReviewItem(null)}
                  className="absolute top-3 right-3 p-1.5 bg-black/40 hover:bg-black/60 text-white rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
                <div className="absolute bottom-3 left-4 text-white">
                  <h3 className="text-sm font-bold font-display uppercase text-slate-200">Xaridorlar fikrlari</h3>
                  <h4 className="text-base font-black truncate max-w-[320px] text-white tracking-tight">{activeReviewItem.name}</h4>
                </div>
              </div>

              {/* Review content pool rendering customized values */}
              <div className="flex-grow overflow-y-auto p-4 space-y-4" id="reviews-feed">
                <div className="flex items-center gap-4 bg-amber-50 border border-amber-100/50 p-3 rounded-xl mb-2" id="rating-stats-banner">
                  <span className="text-3xl font-black text-amber-500 font-sans tracking-tight shrink-0">{activeReviewItem.rating}</span>
                  <div>
                    <div className="flex items-center text-amber-500 text-xs mb-0.5">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} className="w-3.5 h-3.5 fill-amber-500 text-amber-500 mr-0.5 shrink-0" />
                      ))}
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium font-sans">
                      Umumiy xaridchilar qoniqishi • Toʻla verifies qilingan xaridlar
                    </span>
                  </div>
                </div>

                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Top Sharhlar (Verify qilingan xaridlar)</span>
                
                {MOCK_REVIEWS_POOL.map((rev) => (
                  <div key={rev.id} className="p-3 border border-slate-100 rounded-xl space-y-2 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <img 
                          src={rev.userAvatar} 
                          alt={rev.userName}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full object-cover bg-slate-100"
                        />
                        <span className="font-extrabold text-slate-900 font-display">{rev.userName}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium font-sans">{rev.date}</span>
                    </div>

                    <div className="flex items-center text-amber-500 text-[10px] bg-amber-50 px-1 py-0.5 rounded w-fit">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500 mr-0.5" />
                      <span>{rev.rating} ball</span>
                    </div>

                    <p className="text-slate-600 text-xs leading-relaxed italic">
                      "{rev.comment}"
                    </p>
                  </div>
                ))}
              </div>

              {/* Drawer footer button */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 shrink-0 text-center">
                <button
                  onClick={() => setActiveReviewItem(null)}
                  className="px-6 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl shadow-xs transition-transform cursor-pointer active:scale-95"
                >
                  Yopish va Menuga Qaytish
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

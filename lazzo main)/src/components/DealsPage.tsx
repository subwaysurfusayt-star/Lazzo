import React, { useState, useEffect, useMemo } from 'react';
import { FoodItem } from '../types';
import { FOODS_DATA, RESTAURANTS_DATA } from '../data';
import { 
  Flame, 
  MapPin, 
  Star, 
  Heart, 
  Clock, 
  ShoppingBag, 
  Filter, 
  Percent, 
  ThumbsUp, 
  TrendingUp,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getDistanceInKm, formatDistance } from '../utils/geo';

interface DealsPageProps {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectRestaurant: (resId: string) => void;
  userCoords: { lat: number; lng: number };
  isGpsActive: boolean;
  gpsError: string | null;
  requestGpsLocation: () => void;
}

export default function DealsPage({ 
  favorites, 
  onToggleFavorite, 
  onSelectRestaurant,
  userCoords,
  isGpsActive,
  gpsError,
  requestGpsLocation
}: DealsPageProps) {
  const [sortBy, setSortBy] = useState<'masofa' | 'chegirma' | 'narx'>('masofa');
  const [activeTab, setActiveTab] = useState<'barchasi' | 'hot'>('barchasi');

  // Realistic ticking countdown timer (ends at midnight of the current day)
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      
      const diff = endOfDay.getTime() - now.getTime();
      if (diff <= 0) {
        return "00:00:00";
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      const hStr = hours.toString().padStart(2, '0');
      const mStr = minutes.toString().padStart(2, '0');
      const sStr = seconds.toString().padStart(2, '0');

      return `${hStr}:${mStr}:${sStr}`;
    };

    setTimeLeft(calculateTimeLeft());
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const restaurantMap = useMemo(() => {
    const map = new Map<string, any>();
    RESTAURANTS_DATA.forEach(r => map.set(r.id, r));
    return map;
  }, []);

  // Filter food items that have original prices (i.e. of discounted foods only)
  const discountFoods = useMemo(() => {
    const discounted = FOODS_DATA.filter(food => food.originalPrice != null && food.discountPercent != null);
    
    const withDist = discounted.map(food => {
      const rest = restaurantMap.get(food.restaurantId);
      const calculatedDistance = rest 
        ? getDistanceInKm(userCoords.lat, userCoords.lng, rest.lat, rest.lng) 
        : (food.distance || 1.2);
      return {
        ...food,
        calculatedDistance
      };
    });

    let result = withDist;
    if (activeTab === 'hot') {
      result = result.filter(food => (food.discountPercent || 0) >= 30);
    }

    // Sorting implementation
    return result.sort((a, b) => {
      if (sortBy === 'masofa') {
        return a.calculatedDistance - b.calculatedDistance; // closest first
      } else if (sortBy === 'chegirma') {
        return (b.discountPercent || 0) - (a.discountPercent || 0); // biggest discount first
      } else {
        return a.price - b.price; // cheapest first
      }
    });
  }, [sortBy, activeTab, restaurantMap, userCoords]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-12" id="deals-page-container">
      {/* 1. Header and Countdown Banner */}
      <div 
        id="deals-market-banner"
        className="relative rounded-3xl bg-gradient-to-r from-[#0F5132] to-[#198754] p-6 md:p-8 text-white shadow-xl overflow-hidden mb-8 flex flex-col md:flex-row justify-between items-center gap-6"
      >
        {/* Background decorative vector shapes */}
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-white/5 rounded-l-full pointer-events-none transform translate-x-12 scale-110" />
        <div className="absolute left-1/4 top-1/4 w-8 h-8 bg-white/10 rounded-full blur-xs pointer-events-none" />

        <div className="space-y-2 text-center md:text-left z-10">
          <span className="bg-red-500/95 text-white font-extrabold text-[10px] md:text-xs px-3 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm mb-1.5">
            <Flame className="w-3.5 h-3.5 animate-pulse shrink-0 fill-white text-white" />
            Chegirmalar Bozori
          </span>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight font-display">
            Siz uchun eng saxovatli <span className="text-amber-300">Chegirmalar</span>
          </h1>
          <p className="text-emerald-100 text-xs md:text-sm max-w-lg leading-relaxed">
            Yaqin-atrofdagi eng muhtasham taomlar va takliflar. Eng yaxshi narxlar kafolatlanadi.
          </p>
        </div>

        {/* Ticking countdown section */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex flex-col items-center justify-center text-center shrink-0 w-full sm:w-auto md:min-w-[180px] z-10 shadow-lg" id="deals-countdown-box">
          <div className="flex items-center gap-1.5 text-xs text-amber-200 font-bold mb-1 uppercase tracking-wider">
            <Clock className="w-4 h-4 shrink-0 text-amber-300" />
            <span>Muddati tugaydi:</span>
          </div>
          <span className="text-2xl font-black font-mono tracking-widest text-shadow-sm text-white">
            {timeLeft || "12:15:20"}
          </span>
          <span className="text-[9px] text-white/70 block mt-0.5">Tezlashib qoling!</span>
        </div>
      </div>

      {/* 2. Selection Tabs & Sorting Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5 mb-8" id="deals-filters-row">
        
        {/* Marketplace subtabs */}
        <div className="flex bg-slate-100 rounded-xl p-1 shrink-0 w-fit" id="deals-tabs">
          <button
            onClick={() => setActiveTab('barchasi')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'barchasi' 
              ? 'bg-white text-slate-900 shadow-xs' 
              : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Barcha aksiyalar</span>
          </button>
          <button
            onClick={() => setActiveTab('hot')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'hot' 
              ? 'bg-white text-red-500 shadow-xs' 
              : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Flame className="w-3.5 h-3.5 fill-red-500 text-red-500" />
            <span>Jazirama takliflar (🔥 30%+)</span>
          </button>
        </div>

        {/* Dynamic sorting buttons */}
        <div className="flex items-center gap-2" id="deals-sorting-panel">
          <span className="text-slate-400 text-xs font-medium hidden md:inline">Saralash:</span>
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1" id="deals-sort-buttons-wrapper">
            {[
              { id: 'masofa', label: 'Yaqinlaridan birinchi', icon: MapPin },
              { id: 'chegirma', label: 'Eng katta chegirma', icon: Percent },
              { id: 'narx', label: 'Arzonlaridan birinchi', icon: TrendingUp }
            ].map((btn) => {
              const Icon = btn.icon;
              const isSelected = sortBy === btn.id;
              return (
                <button
                  key={btn.id}
                  onClick={() => setSortBy(btn.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    isSelected 
                    ? 'bg-primary/5 text-primary' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                  }`}
                  title={btn.label}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Marketplace Food Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="deals-grid">
        <AnimatePresence mode="popLayout">
          {discountFoods.map((food) => {
            const isFav = favorites.includes(food.id);
            const original = food.originalPrice || 0;
            const savings = original - food.price;
            
            // Define color styles based on how big the discount is
            const isHotDeal = (food.discountPercent || 0) >= 30;

            return (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25 }}
                key={food.id}
                id={`deal-card-${food.id}`}
                className={`bg-white rounded-card overflow-hidden shadow-sm hover:shadow-md border transition-all flex flex-col group relative ${
                  isHotDeal ? 'border-amber-400 ring-2 ring-amber-400/10' : 'border-slate-100'
                }`}
              >
                {/* Image Section */}
                <div className="relative aspect-video overflow-hidden bg-slate-50 shrink-0" id={`deal-img-wrapper-${food.id}`}>
                  <img 
                    src={food.image} 
                    alt={food.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Glassmorphic overlay containing original, discounted prices and discount % */}
                  <div className="absolute max-h-fit inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent flex flex-col justify-end p-4 text-white" id={`deal-overlay-prices-${food.id}`}>
                    
                    {/* Discount PERCENT pill */}
                    <span className="absolute top-3 left-3 bg-red-600 text-white font-extrabold text-xs px-3 py-1.5 rounded-lg shadow-md uppercase tracking-wider animate-pulse flex items-center gap-1 border border-white/20">
                      <Percent className="w-3.5 h-3.5" />
                      {food.discountPercent}% Chegirma
                    </span>

                    {/* Hot deal overlay icon badge */}
                    {isHotDeal && (
                      <span className="absolute top-3 right-3 bg-amber-500 text-white font-black text-[10px] px-2.5 py-1 rounded-md shadow-md uppercase tracking-wider flex items-center gap-1">
                        <Flame className="w-3 h-3 fill-white text-white" />
                        HOT DEAL
                      </span>
                    )}

                    {/* Price structure labels in banner overlay */}
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-lg md:text-xl font-black text-amber-300 drop-shadow-sm font-sans">
                        {food.price.toLocaleString('uz-UZ')} soʻm
                      </span>
                      <span className="text-xs text-white/70 line-through">
                        {original.toLocaleString('uz-UZ')} soʻm
                      </span>
                    </div>
                  </div>

                  {/* Favorite Button */}
                  <button
                    onClick={() => onToggleFavorite(food.id)}
                    className="absolute top-3 right-3 p-2 bg-white/95 text-slate-700 hover:text-red-500 rounded-full shadow-md z-10 transition-transform active:scale-90"
                    title="Sevimlilarga qoʻshish"
                  >
                    <Heart className={`w-4.5 h-4.5 ${isFav ? 'fill-red-500 text-red-500 scale-105' : ''}`} />
                  </button>
                </div>

                {/* Foods detail and savings analysis */}
                <div className="p-4 flex-1 flex flex-col justify-between" id={`deal-body-${food.id}`}>
                  <div>
                    {/* Header */}
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <h3 className="font-extrabold text-slate-900 group-hover:text-primary transition-colors font-display text-base tracking-tight leading-snug">
                        {food.name}
                      </h3>
                      <div className="flex items-center text-xs font-bold text-amber-500 bg-amber-50 py-0.5 px-2 rounded-md shrink-0">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500 mr-0.5" />
                        <span>{food.rating}</span>
                      </div>
                    </div>

                    {/* Restaurant redirect anchor pill */}
                    <button
                      onClick={() => onSelectRestaurant(food.restaurantId)}
                      className="text-secondary hover:text-primary font-bold text-xs flex items-center gap-1.5 hover:underline mb-3 cursor-pointer py-0.5"
                    >
                      <span>🏨 {food.restaurantName}</span>
                    </button>

                    <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed mb-4">
                      {food.description}
                    </p>
                  </div>

                  {/* Pricing economics stats: how much is saved */}
                  <div className="border-t border-slate-100 pt-3 flex flex-col gap-2.5" id={`deal-economics-${food.id}`}>
                    <div className="flex items-center justify-between text-xs" id="deal-specs-row">
                      <span className="flex items-center gap-1 text-[#0D6EFD] font-extrabold">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        📍 {formatDistance(food.calculatedDistance)}
                      </span>
                      <span className="text-slate-400 text-[11px] font-medium">🔥 {food.calories} kcal</span>
                    </div>

                    {/* Savings calculator indicator */}
                    <div className="bg-emerald-50 text-primary py-2 px-3 rounded-xl flex items-center justify-between text-[11px] font-bold border border-emerald-100/50" id={`deal-saving-badge-${food.id}`}>
                      <div className="flex items-center gap-1">
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>Olingan iqtisod:</span>
                      </div>
                      <span>+{savings.toLocaleString('uz-UZ')} soʻm tejaldi!</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

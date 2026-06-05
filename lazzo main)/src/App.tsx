import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Flame, 
  Store, 
  User, 
  Heart,
  ChevronRight,
  Sparkles,
  Compass,
  ShoppingCart
} from 'lucide-react';
import { INITIAL_USER_PROFILE } from './data';
import { UserProfile } from './types';
import AIAssistant from './components/AIAssistant';
import { motion, AnimatePresence } from 'motion/react';
import { Suspense, lazy } from 'react';

// Lazy loading heavy view components for optimized initial load, code splitting, and browser chunking
const SearchPage = lazy(() => import('./components/SearchPage'));
const MapPage = lazy(() => import('./components/MapPage'));
const DealsPage = lazy(() => import('./components/DealsPage'));
const RestaurantsPage = lazy(() => import('./components/RestaurantsPage'));
const CateringOrderPage = lazy(() => import('./components/CateringOrderPage'));
const ProfilePage = lazy(() => import('./components/ProfilePage'));

// High-fidelity shimmer skeleton loader that matches the Lazzo corporate styling language
function PageSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto p-6 md:p-8 space-y-6 animate-pulse" id="page-skeleton">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="h-7 w-48 bg-slate-200 rounded-lg"></div>
          <div className="h-4 w-80 bg-slate-250 rounded-md"></div>
        </div>
        <div className="h-10 w-28 bg-slate-200 rounded-xl hidden sm:block"></div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="bg-white border border-slate-100 p-6 rounded-[22px] space-y-4 shadow-sm">
            <div className="h-48 bg-slate-100/75 rounded-2xl w-full"></div>
            <div className="space-y-2">
              <div className="h-5 w-2/3 bg-slate-200 rounded-md"></div>
              <div className="h-4 w-1/2 bg-slate-200 rounded-md"></div>
            </div>
            <div className="flex gap-2 pt-2">
              <div className="h-8 w-16 bg-slate-200 rounded-lg"></div>
              <div className="h-8 w-16 bg-slate-200 rounded-lg"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type TabType = 'qidiruv' | 'xarita' | 'aksiyalar' | 'restoranlar' | 'catering' | 'profil';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('qidiruv');
  
  // Geolocation tracking state
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>({
    lat: 41.311081,
    lng: 69.279737
  });
  const [isGpsActive, setIsGpsActive] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const watchIdRef = useRef<number | null>(null);

  const requestGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsError("Joylashuv brauzeringiz orqali qo'llab-quvvatlanmaydi.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setUserCoords(coords);
        setIsGpsActive(true);
        setGpsError(null);

        // Clear previous watcher if exists
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
        }

        // Start watcher
        const id = navigator.geolocation.watchPosition(
          (pos) => {
            setUserCoords({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude
            });
          },
          (err) => {
            console.warn("Live position update error: ", err);
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
        watchIdRef.current = id;
      },
      (error) => {
        console.error("GPS location accuracy error: ", error);
        setIsGpsActive(false);
        setGpsError("Joylashuvga ruxsat berilmadi. Iltimos GPS yoki joylashuv xizmatlarini yoqing.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Clean up watcher on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Shared persistent client-side states
  const [profile, setProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [favorites, setFavorites] = useState<string[]>(INITIAL_USER_PROFILE.favoriteFoods);
  const [savedRestaurants, setSavedRestaurants] = useState<string[]>(INITIAL_USER_PROFILE.savedRestaurants);
  
  // High-level deep link restaurant state
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);

  // Sync favorites toggler
  const handleToggleFavorite = (foodId: string) => {
    setFavorites(prev => {
      const exists = prev.includes(foodId);
      const updated = exists ? prev.filter(id => id !== foodId) : [...prev, foodId];
      // update profile state context
      setProfile(p => ({ ...p, favoriteFoods: updated }));
      return updated;
    });
  };

  // Sync saved restaurants toggler
  const handleToggleSaveRestaurant = (resId: string) => {
    setSavedRestaurants(prev => {
      const exists = prev.includes(resId);
      const updated = exists ? prev.filter(id => id !== resId) : [...prev, resId];
      // update profile state context
      setProfile(p => ({ ...p, savedRestaurants: updated }));
      return updated;
    });
  };

  // Direct redirection from general foods search to restaurant profile view
  const handleSelectRestaurant = (restaurantId: string) => {
    setSelectedRestaurantId(restaurantId);
    setActiveTab('restoranlar');
  };

  // Switch tabs and reset active deep-link restaurant, keeping navigation clean
  const navigateToTab = (tab: TabType) => {
    setActiveTab(tab);
    if (tab !== 'restoranlar') {
      setSelectedRestaurantId(null);
    }
  };

  const navItems = [
    { id: 'qidiruv', label: 'Qidiruv', icon: Search },
    { id: 'xarita', label: 'Xarita', icon: Compass },
    { id: 'aksiyalar', label: 'Aksiyalar', icon: Flame },
    { id: 'restoranlar', label: 'Restoranlar', icon: Store },
    { id: 'catering', label: 'Catering', icon: ShoppingCart },
    { id: 'profil', label: 'Profil', icon: User }
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex md:flex-row flex-col font-sans text-slate-800 selection:bg-primary/20 selection:text-primary w-full overflow-x-hidden">
      {/* 1. Desktop Sidebar Layout */}
      <aside className="hidden md:flex w-64 h-screen sticky top-0 bg-white border-r border-slate-200 flex-col p-6 shrink-0 z-40" id="desktop-sidebar">
        <div className="mb-10 pl-2 lg:pl-4" id="sidebar-header">
          <h1 className="text-3xl font-black text-primary tracking-tight font-display uppercase leading-none">Lazzo</h1>
          <p className="text-[10px] text-emerald-750 font-extrabold tracking-widest uppercase mt-1">Taom Kashfiyoti</p>
        </div>

        <nav className="space-y-1 pl-2 pr-0 flex-1" id="sidebar-navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-nav-item-${item.id}`}
                onClick={() => navigateToTab(item.id as TabType)}
                className={`w-full flex items-center gap-3.5 p-3.5 font-bold text-sm transition-all duration-200 cursor-pointer text-left ${
                  isActive 
                  ? 'bg-slate-50 text-primary border-r-4 border-primary rounded-l-2xl rounded-r-none' 
                  : 'text-slate-550 hover:bg-slate-50/50 hover:text-slate-800 rounded-l-2xl'
                }`}
              >
                <Icon className={`w-5 h-5 ${item.id === 'aksiyalar' && isActive ? 'animate-bounce' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Partner Promo widget */}
        <div className="mx-2 mb-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl cursor-pointer hover:bg-slate-100/60 transition-all group" id="sidebar-partner-block">
          <p className="text-[9px] font-extrabold tracking-wider text-slate-400 uppercase mb-1">HAMKORLIK</p>
          <p className="text-xs font-bold text-slate-700 group-hover:text-primary transition-colors">Restoraningizni qo'shing</p>
        </div>
      </aside>

      {/* 2. Mobile Header Navigation Bar (Sticky Top) */}
      <header className="md:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 py-3 shrink-0" id="lazzo-main-header">
        <div className="flex items-center justify-between gap-4">
          {/* Logo Brand Segment */}
          <div 
            onClick={() => navigateToTab('qidiruv')}
            className="flex items-center gap-2 cursor-pointer select-none group" 
            id="brand-logo"
          >
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-md shadow-primary/20 group-hover:scale-[1.03] transition-transform">
              <span className="font-extrabold text-2xl font-display text-white tracking-widest">L</span>
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight font-display text-primary block leading-none">Lazzo</span>
              <span className="text-[9px] font-bold text-slate-400 tracking-wider block uppercase">Taom Kashfiyoti</span>
            </div>
          </div>

          {/* User Account / Navigation Context Indicator */}
          <div className="flex items-center gap-3" id="header-profile-avatar-block">
            <button
              onClick={() => navigateToTab('profil')}
              className="flex items-center gap-2 text-left group cursor-pointer"
              id="header-profile-redirect"
              title="Profilga oʻtish"
            >
              <img 
                src={profile.avatar} 
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-slate-200 group-hover:border-primary transition-colors shrink-0 shadow-sm"
              />
            </button>
          </div>
        </div>
      </header>

      {/* 3. Main Container Block (Header & Viewport) */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto" id="main-scroll-layout">
        
        {/* Sticky Desktop Main Header Bar */}
        <header className="hidden md:flex sticky top-0 bg-[#F8F9FA]/90 backdrop-blur-md z-40 px-8 py-5 border-b border-slate-200/40 items-center justify-between shrink-0" id="desktop-unified-header">
          <div>
            <h2 className="text-xl font-bold font-display text-slate-900 leading-tight">
              {activeTab === 'qidiruv' && "Qidiruv"}
              {activeTab === 'xarita' && "Xarita"}
              {activeTab === 'aksiyalar' && "Aksiyalar"}
              {activeTab === 'restoranlar' && "Restoranlar"}
              {activeTab === 'catering' && "Catering"}
              {activeTab === 'profil' && "Profil"}
            </h2>
            <p className="text-xs text-slate-400 tracking-wide mt-0.5">
              {activeTab === 'qidiruv' && "Lazzo lazzatlar sarhadlari bo'ylab"}
              {activeTab === 'xarita' && "Yaqin atrofdagi restoranlar xaritasi"}
              {activeTab === 'aksiyalar' && "Bugungi eng qaynoq takliflar va chegirmalar"}
              {activeTab === 'restoranlar' && "Toshkentdagi eng mashhur kafe-restoranlar"}
              {activeTab === 'catering' && "Aqlli ofis catering va tavsiyalar platformasi"}
              {activeTab === 'profil' && "Shaxsiy ma'lumotlar va buyurtmalar tarixi"}
            </p>
          </div>

          {/* User ID card block exactly matching top right of screenshot */}
          <div 
            onClick={() => navigateToTab('profil')}
            className="flex items-center gap-3 bg-white border border-slate-200/80 px-4 py-2 rounded-2xl shadow-xs cursor-pointer hover:bg-slate-50/50 transition-all select-none" 
            id="header-user-badge"
          >
            <div className="relative shrink-0">
              <img 
                src={profile.avatar} 
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-slate-100"
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-primary border-2 border-white rounded-full"></div>
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-slate-900 leading-none mb-1">Zonex Lazzo</p>
              <p className="text-[10px] font-extrabold text-[#0F5132] uppercase tracking-wider">Mijoz</p>
            </div>
          </div>
        </header>

        {/* 4. Scrollable Active Page Container */}
        <main className="flex-1 w-full bg-[#F8F9FA] pb-10" id="lazzo-main-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="w-full h-full"
            >
              <Suspense fallback={<PageSkeleton />}>
                {activeTab === 'qidiruv' && (
                  <SearchPage 
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    onSelectRestaurant={handleSelectRestaurant}
                    userCoords={userCoords}
                    isGpsActive={isGpsActive}
                    gpsError={gpsError}
                    requestGpsLocation={requestGpsLocation}
                  />
                )}

                {activeTab === 'xarita' && (
                  <MapPage 
                    onSelectRestaurant={handleSelectRestaurant}
                    userCoords={userCoords}
                    isGpsActive={isGpsActive}
                    gpsError={gpsError}
                    requestGpsLocation={requestGpsLocation}
                  />
                )}

                {activeTab === 'aksiyalar' && (
                  <DealsPage 
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    onSelectRestaurant={handleSelectRestaurant}
                    userCoords={userCoords}
                    isGpsActive={isGpsActive}
                    gpsError={gpsError}
                    requestGpsLocation={requestGpsLocation}
                  />
                )}

                {activeTab === 'restoranlar' && (
                  <RestaurantsPage 
                    selectedRestaurantId={selectedRestaurantId}
                    setSelectedRestaurantId={setSelectedRestaurantId}
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    savedRestaurants={savedRestaurants}
                    onToggleSaveRestaurant={handleToggleSaveRestaurant}
                    userCoords={userCoords}
                    isGpsActive={isGpsActive}
                    gpsError={gpsError}
                    requestGpsLocation={requestGpsLocation}
                  />
                )}

                {activeTab === 'catering' && (
                  <CateringOrderPage />
                )}

                {activeTab === 'profil' && (
                  <ProfilePage 
                    profile={profile}
                    setProfile={setProfile}
                    onSelectRestaurant={handleSelectRestaurant}
                    favorites={favorites}
                    savedRestaurants={savedRestaurants}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleSaveRestaurant={handleToggleSaveRestaurant}
                  />
                )}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* 5. Floating Glassmorphism Tab Bar (Mobile Navigation) */}
      <div className="md:hidden fixed bottom-4 inset-x-4 z-40" id="mobile-floating-navigation">
        <nav className="glass rounded-[24px] shadow-2xl p-2 flex items-center justify-around border border-white/20" id="mobile-tabs-grid">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-nav-item-${item.id}`}
                onClick={() => navigateToTab(item.id as TabType)}
                className={`flex flex-col items-center justify-center p-2 rounded-2xl min-w-[56px] min-h-[44px] cursor-pointer transition-all active:scale-95 ${
                  isActive 
                  ? 'bg-primary text-white shadow-md shadow-primary/10' 
                  : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${item.id === 'aksiyalar' && isActive ? 'animate-bounce' : ''}`} />
                <span className="text-[9px] font-bold mt-1 tracking-tight leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Floating Advanced AI food discovery & nutrition guide assistant */}
      {activeTab !== 'catering' && (
        <AIAssistant activeTab={activeTab} onNavigate={(tab) => navigateToTab(tab)} />
      )}
    </div>
  );
}

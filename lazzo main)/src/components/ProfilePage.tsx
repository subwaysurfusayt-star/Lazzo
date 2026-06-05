import React, { useState, useMemo } from 'react';
import { UserProfile, Restaurant, FoodItem } from '../types';
import { RESTAURANTS_DATA, FOODS_DATA } from '../data';
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Heart, 
  Settings, 
  Globe, 
  MessageSquare,
  Clock,
  Star,
  DollarSign,
  Activity,
  LogOut,
  Sliders,
  CheckCircle,
  Bell,
  Lock,
  Edit,
  Save,
  Trash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProfilePageProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  onSelectRestaurant: (resId: string) => void;
  favorites: string[];
  savedRestaurants: string[];
  onToggleFavorite: (id: string) => void;
  onToggleSaveRestaurant: (id: string) => void;
}

export default function ProfilePage({
  profile,
  setProfile,
  onSelectRestaurant,
  favorites,
  savedRestaurants,
  onToggleFavorite,
  onToggleSaveRestaurant
}: ProfilePageProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<'uz' | 'ru' | 'en'>('uz');
  const [isEditing, setIsEditing] = useState(false);
  
  // Local inputs for profile editing
  const [editedName, setEditedName] = useState(profile.name);
  const [editedPhone, setEditedPhone] = useState(profile.phone);
  const [editedEmail, setEditedEmail] = useState(profile.email);
  const [editedAddress, setEditedAddress] = useState(profile.address);

  // Settings switches states
  const [pushNotifications, setPushNotifications] = useState(true);
  const [marketingSms, setMarketingSms] = useState(false);
  const [saveHistory, setSaveHistory] = useState(true);

  // Notice alert banner on profile updates
  const [notice, setNotice] = useState<string | null>(null);

  // Translate basic terms based on active language key
  const t = useMemo(() => {
    const translations = {
      uz: {
        profileTitle: 'Mening Profilim',
        editLabel: 'Tahrirlash',
        saveLabel: 'Saqlash',
        savedResTab: 'Saqlangan Restoranlar',
        favFoodsTab: 'Yoqtirgan Taomlarim',
        reviewsTab: 'Fikr-mulohazalar',
        settingsTab: 'Ilova Sozlamalari',
        langSelector: 'Tizim Tili',
        nameLabel: 'Ism va Familiya',
        phoneLabel: 'Telefon Raqam',
        addressLabel: 'Yetkazib berish manzili',
        noSavedRes: 'Sizda saqlangan restoranlar mavjud emas.',
        noFavFoods: 'Yoqtirgan taomlaringiz hali qoʻshilmagan.',
        noReviews: 'Siz hali sharhlar yozmagansiz.',
        aboutLabel: 'Lazzo haqida',
        activeNotice: 'Muvaffaqiyatli saqlandi!'
      },
      ru: {
        profileTitle: 'Мой Профиль',
        editLabel: 'Редактировать',
        saveLabel: 'Сохранить',
        savedResTab: 'Сохраненные рестораны',
        favFoodsTab: 'Любимые блюда',
        reviewsTab: 'Отзывы и оценки',
        settingsTab: 'Настройки приложения',
        langSelector: 'Язык интерфейса',
        nameLabel: 'Имя и Фамилия',
        phoneLabel: 'Номер телефона',
        addressLabel: 'Адрес доставки',
        noSavedRes: 'У вас нет сохраненных ресторанов.',
        noFavFoods: 'Любимые блюда еще не добавлены.',
        noReviews: 'Вы еще не оставили ни одного отзыва.',
        aboutLabel: 'О платформе Lazzo',
        activeNotice: 'Успешно сохранено!'
      },
      en: {
        profileTitle: 'My Profile',
        editLabel: 'Edit Profile',
        saveLabel: 'Save Changes',
        savedResTab: 'Saved Restaurants',
        favFoodsTab: 'Favorite Foods',
        reviewsTab: 'My Reviews',
        settingsTab: 'App Settings',
        langSelector: 'System Language',
        nameLabel: 'Full Name',
        phoneLabel: 'Phone Number',
        addressLabel: 'Delivery Address',
        noSavedRes: 'No saved restaurants yet.',
        noFavFoods: 'Favorite foods have not been added yet.',
        noReviews: 'You have not written any reviews yet.',
        aboutLabel: 'About Lazzo',
        activeNotice: 'Successfully updated!'
      }
    };
    return translations[selectedLanguage];
  }, [selectedLanguage]);

  // Fetch full food objects corresponding to favorited IDs
  const favoriteFoodsList = useMemo(() => {
    return FOODS_DATA.filter(food => favorites.includes(food.id));
  }, [favorites]);

  // Fetch full restaurant objects corresponding to saved IDs
  const savedRestaurantsList = useMemo(() => {
    return RESTAURANTS_DATA.filter(res => savedRestaurants.includes(res.id));
  }, [savedRestaurants]);

  // Handle profile update click
  const handleSaveProfile = () => {
    setProfile(prev => ({
      ...prev,
      name: editedName,
      phone: editedPhone,
      email: editedEmail,
      address: editedAddress
    }));
    setIsEditing(false);
    
    setNotice(t.activeNotice);
    setTimeout(() => setNotice(null), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-12 space-y-8" id="profile-page-wrapper">
      
      {/* 1. Profile Title Sheet */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4" id="profile-header-strip">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight font-display mb-1.5 flex items-center gap-2">
            <User className="w-8 h-8 text-primary" />
            <span>{t.profileTitle}</span>
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm">Maʻlumotlaringizni tahrirlashingiz, sevimlilaringizni koʻrishingiz va sozlamalarni boshqarishingiz mumkin.</p>
        </div>

        {/* Floating status updates notice banner */}
        <AnimatePresence>
          {notice && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="px-4 py-2 bg-emerald-50 text-[#198754] border border-emerald-100 rounded-xl text-xs font-bold font-sans flex items-center gap-1.5 shadow-xs"
            >
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{notice}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="profile-grid">
        
        {/* 2. LEFT SIDEBAR COLUMN: User Account info display */}
        <div className="lg:col-span-1 space-y-6" id="profile-sidebar-col">
          {/* Main info card */}
          <div className="bg-white rounded-card overflow-hidden border border-slate-100 shadow-sm p-6 space-y-6 flex flex-col items-center text-center relative" id="profile-avatar-card">
            
            {/* Top decorative shape */}
            <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-r from-[#0F5132]/60 to-[#198754]/60" />

            <div className="relative mt-4" id="avatar-container">
              <img 
                src={profile.avatar} 
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover bg-slate-100 shrink-0"
              />
              <span className="absolute bottom-1 right-1 bg-primary text-white p-1.5 rounded-full shadow-md cursor-pointer hover:scale-105 transition-transform" title="Rasmni oʻzgartirish">
                <Settings className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Profile specifications info */}
            <div className="space-y-4 w-full" id="profile-fields-list">
              {!isEditing ? (
                <div className="space-y-1" id="profile-view-fields">
                  <h2 className="text-xl font-extrabold text-slate-900 font-display leading-tight">{profile.name}</h2>
                  <span className="text-[11px] font-bold text-slate-400 font-mono tracking-wider">ID: LZ-25910</span>
                </div>
              ) : (
                <div className="space-y-3 text-left" id="profile-edit-inputs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1 uppercase">{t.nameLabel}</label>
                    <input 
                      type="text" 
                      value={editedName} 
                      onChange={(e) => setEditedName(e.target.value)}
                      className="w-full text-xs p-2 bg-[#F8F9FA] border border-slate-200 rounded-xl focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="border-t border-slate-100 pt-5 space-y-3.5 text-left text-xs" id="profile-meta-details">
                <div className="flex items-center gap-3 text-slate-600" id="phone-meta">
                  <Phone className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                  {!isEditing ? (
                    <span className="font-semibold">{profile.phone}</span>
                  ) : (
                    <input 
                      type="text" 
                      value={editedPhone} 
                      onChange={(e) => setEditedPhone(e.target.value)}
                      className="flex-1 text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                    />
                  )}
                </div>

                <div className="flex items-center gap-3 text-slate-600" id="email-meta">
                  <Mail className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                  {!isEditing ? (
                    <span className="font-semibold">{profile.email}</span>
                  ) : (
                    <input 
                      type="text" 
                      value={editedEmail} 
                      onChange={(e) => setEditedEmail(e.target.value)}
                      className="flex-1 text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                    />
                  )}
                </div>

                <div className="flex items-start gap-3 text-slate-600" id="address-meta">
                  <MapPin className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">{t.addressLabel}</span>
                    {!isEditing ? (
                      <span className="font-medium inline-block text-slate-700 leading-normal">{profile.address}</span>
                    ) : (
                      <textarea 
                        value={editedAddress} 
                        onChange={(e) => setEditedAddress(e.target.value)}
                        className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none mt-1 h-14 resize-none leading-relaxed"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Editing buttons toggle actions */}
            {!isEditing ? (
              <button
                id="edit-profile-btn"
                onClick={() => setIsEditing(true)}
                className="w-full py-2.5 px-4 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{t.editLabel}</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2 w-full pt-2" id="edit-profile-actions">
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditedName(profile.name);
                    setEditedPhone(profile.phone);
                    setEditedEmail(profile.email);
                    setEditedAddress(profile.address);
                  }}
                  className="py-2.5 px-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  id="save-profile-btn"
                  onClick={handleSaveProfile}
                  className="py-2.5 px-3 bg-primary hover:bg-primary-hover text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  {t.saveLabel}
                </button>
              </div>
            )}
          </div>

          {/* Fully featured Language Selector panel */}
          <div className="bg-white rounded-card border border-slate-100 shadow-sm p-5 space-y-4" id="language-settings">
            <div className="flex items-center gap-2" id="lang-title-row">
              <Globe className="w-5 h-5 text-primary" />
              <label className="text-sm font-extrabold text-slate-900 tracking-tight font-display">{t.langSelector}</label>
            </div>
            <div className="grid grid-cols-3 gap-2" id="languages-grid">
              {[
                { code: 'uz', name: 'Oʻzbek' },
                { code: 'ru', name: 'Русский' },
                { code: 'en', name: 'English' }
              ].map((lang) => {
                const isActive = selectedLanguage === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => setSelectedLanguage(lang.code as any)}
                    className={`py-2 px-1 text-center rounded-xl text-xs font-extrabold border transition-colors cursor-pointer block ${
                      isActive 
                      ? 'border-primary bg-primary/5 text-primary' 
                      : 'border-slate-100 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {lang.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. RIGHT CONTENT AREA COLUMN: Tabs content for saved entries, reviews and settings */}
        <div className="lg:col-span-2 space-y-6" id="profile-content-col">
          
          {/* Saqlangan Restoranlar Column Container */}
          <div className="bg-white rounded-card border border-slate-100 shadow-sm p-6" id="saved-restaurants-box">
            <h3 className="text-base font-extrabold text-slate-950 font-display mb-4 tracking-tight flex items-center justify-between">
              <span>🏩 {t.savedResTab}</span>
              <span className="text-xs text-slate-400 font-medium">({savedRestaurantsList.length} ta)</span>
            </h3>

            {savedRestaurantsList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="saved-res-grid">
                {savedRestaurantsList.map((res) => (
                  <div 
                    key={res.id}
                    onClick={() => onSelectRestaurant(res.id)}
                    className="p-3 border border-slate-100 hover:bg-slate-50 rounded-xl cursor-pointer transition-all flex gap-3.5 group relative"
                  >
                    <img 
                      src={res.coverImage} 
                      alt={res.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-lg object-cover bg-slate-100 shrink-0 border border-slate-150"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 truncate font-display group-hover:text-primary transition-colors leading-tight mb-0.5">{res.name}</h4>
                        <p className="text-[10px] text-slate-400 truncate leading-relaxed">{res.address}</p>
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 pt-1">
                        <span className="flex items-center text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 mr-0.5" />
                          {res.rating}
                        </span>
                        <span>📍 {res.distance} km</span>
                      </div>
                    </div>

                    {/* Quick remove bookmark button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation(); // prevent modal click
                        onToggleSaveRestaurant(res.id);
                      }}
                      className="absolute top-2 right-2 text-slate-300 hover:text-red-500 transition-colors p-1"
                      title="Oʻchirish"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400" id="no-saved-restaurants">
                <span className="text-2xl">🏨</span>
                <p className="text-xs mt-2">{t.noSavedRes}</p>
              </div>
            )}
          </div>

          {/* Yoqtirgan Taomlarim container */}
          <div className="bg-white rounded-card border border-slate-100 shadow-sm p-6" id="favorite-foods-box">
            <h3 className="text-base font-extrabold text-slate-950 font-display mb-4 tracking-tight flex items-center justify-between">
              <span>🍔 {t.favFoodsTab}</span>
              <span className="text-xs text-slate-400 font-medium">({favoriteFoodsList.length} ta)</span>
            </h3>

            {favoriteFoodsList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="favorite-foods-grid">
                {favoriteFoodsList.map((food) => (
                  <div 
                    key={food.id}
                    className="p-3 border border-slate-100 hover:border-slate-200 rounded-xl transition-all flex gap-3.5 group relative"
                  >
                    <img 
                      src={food.image} 
                      alt={food.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-lg object-cover bg-slate-100 shrink-0 border border-slate-150"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 font-display truncate leading-tight mb-0.5">{food.name}</h4>
                        {/* Restaurant redirect button */}
                        <button
                          onClick={() => onSelectRestaurant(food.restaurantId)}
                          className="text-[#198754] text-[9px] font-bold hover:underline truncate text-left max-w-[150px] block"
                        >
                          🏨 {food.restaurantName}
                        </button>
                      </div>
                      <span className="text-primary font-black text-[11px] pt-1 block">
                        {food.price.toLocaleString('uz-UZ')} soʻm
                      </span>
                    </div>

                    {/* Quick remove favorite button */}
                    <button
                      onClick={() => onToggleFavorite(food.id)}
                      className="absolute top-2 right-2 text-slate-300 hover:text-red-500 transition-colors p-1"
                      title="Yoqtirganlardan oʻchirish"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400" id="no-favorite-foods">
                <span className="text-2xl">🍕</span>
                <p className="text-xs mt-2">{t.noFavFoods}</p>
              </div>
            )}
          </div>

          {/* historic User Reviews Box */}
          <div className="bg-white rounded-card border border-slate-100 shadow-sm p-6" id="user-reviews-box">
            <h3 className="text-base font-extrabold text-slate-950 font-display mb-4 tracking-tight flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 text-primary" />
              <span>{t.reviewsTab}</span>
            </h3>

            {profile.reviews.length > 0 ? (
              <div className="space-y-4" id="reviews-history-list">
                {profile.reviews.map((rev, index) => (
                  <div key={index} className="p-3 bg-[#F8F9FA] rounded-xl space-y-2 border border-slate-100">
                    <div className="flex justify-between items-center text-xs text-slate-400 font-semibold font-sans">
                      <span className="text-slate-800 font-extrabold font-display">🏨 {rev.restaurantName}</span>
                      <span>{rev.date}</span>
                    </div>
                    <div className="flex items-center text-amber-500 text-[10px]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star 
                          key={s} 
                          className={`w-3.5 h-3.5 mr-0.5 shrink-0 ${s <= rev.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-200'}`} 
                        />
                      ))}
                    </div>
                    <p className="text-slate-600 text-xs italic">
                      "{rev.text}"
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400" id="no-user-reviews">
                <span className="text-2xl">✍️</span>
                <p className="text-xs mt-2">{t.noReviews}</p>
              </div>
            )}
          </div>

          {/* App Settings Custom Settings selectors toggling switches */}
          <div className="bg-white rounded-card border border-slate-100 shadow-sm p-6 space-y-4" id="app-settings-box">
            <h3 className="text-base font-extrabold text-slate-900 font-display tracking-tight flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              <span>{t.settingsTab}</span>
            </h3>

            <div className="space-y-3.5" id="settings-switches-list">
              <div className="flex items-center justify-between p-3 border border-slate-50 hover:bg-slate-50/50 rounded-xl transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-900 block">Push xabarnomalar</span>
                  <span className="text-[10px] text-slate-400 block">Yangi aksiyalar va taomlar haqida tezkor xabarlar</span>
                </div>
                <button
                  onClick={() => setPushNotifications(!pushNotifications)}
                  className={`w-10 h-5.5 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${pushNotifications ? 'bg-primary' : 'bg-slate-200'}`}
                >
                  <span className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transform transition-transform ${pushNotifications ? 'translate-x-4.5' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 border border-slate-50 hover:bg-slate-50/50 rounded-xl transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-900 block">Sms marketing xabarlari</span>
                  <span className="text-[10px] text-slate-400 block">Muhim haftalik chegirmalar haqida sms-bildirishnomalar</span>
                </div>
                <button
                  onClick={() => setMarketingSms(!marketingSms)}
                  className={`w-10 h-5.5 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${marketingSms ? 'bg-primary' : 'bg-slate-200'}`}
                >
                  <span className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transform transition-transform ${marketingSms ? 'translate-x-4.5' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 border border-slate-50 hover:bg-slate-50/50 rounded-xl transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-900 block">Tarixni saqlash</span>
                  <span className="text-[10px] text-slate-400 block">Buyurtmalar va qidiruvlar tarixini maxfiy saqlab qolish</span>
                </div>
                <button
                  onClick={() => setSaveHistory(!saveHistory)}
                  className={`w-10 h-5.5 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${saveHistory ? 'bg-primary' : 'bg-slate-200'}`}
                >
                  <span className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transform transition-transform ${saveHistory ? 'translate-x-4.5' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

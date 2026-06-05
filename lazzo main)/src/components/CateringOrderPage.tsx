import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
// @ts-ignore
import * as reactWindow from 'react-window';
import { 
  Building2, 
  Users, 
  DollarSign, 
  MapPin, 
  Sparkles, 
  ChevronRight, 
  CheckCircle, 
  TrendingUp, 
  Calendar, 
  Phone, 
  Mail, 
  Globe, 
  Instagram, 
  Info, 
  ShoppingCart, 
  PieChart, 
  BarChart3, 
  LineChart, 
  ArrowUpRight, 
  X, 
  Send,
  Award,
  Crown,
  Lock,
  Heart,
  MessageSquare,
  ShieldAlert,
  HelpCircle,
  ThumbsUp,
  LayoutDashboard,
  ShoppingBag,
  Briefcase,
  FileText,
  UtensilsCrossed,
  Utensils,
  ChefHat,
  Apple,
  Truck,
  Bell,
  Settings,
  Search,
  SlidersHorizontal,
  Wallet,
  BadgeCheck,
  Headset,
  Star,
  Zap,
  Clock,
  Factory,
  CalendarDays,
  ShieldCheck,
  Sprout,
  Leaf
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Providers Data Structure
export interface ProviderCompany {
  id: string;
  name: string;
  category: string;
  capacity?: string;
  price?: string;
  clients?: string;
  location: string;
  phone: string;
  email: string;
  website: string;
  instagram: string;
  address: string;
  size: 'Kichik' | 'Oʻrtacha' | 'Yirik';
  tags: string[];
  description: string;
  responsiblePerson: string;
  statusBadge?: string;
  badgeStyle?: string;
  accentColor?: string;
  rating?: number;
}

const BASE_PROVIDERS: ProviderCompany[] = [
  {
    id: 'p1',
    name: 'TakeEat',
    category: 'Corporate Lunch Delivery',
    location: 'Tashkent',
    clients: '15+',
    phone: '+998 71 200 45 45',
    email: 'catering@takeeat.uz',
    website: 'takeeat.uz',
    instagram: '@takeeat_catering',
    address: 'Toshkent sh., Mirzo Ulugʻbek tumani, Shaxriobod koʻchasi, 24',
    size: 'Yirik',
    tags: ['Office Lunches', 'Industrial Facilities', 'Daily Menu', 'Free Delivery'],
    description: 'Toshkent boʻylab ofislar va sanoat korxonalari uchun bepul va yuqori sifatli tushlik yetkazish xizmati. Biz har kuni 50 dan 300 gacha xodimlarga ega 15+ yirik kompaniyalarga xizmat koʻrsatamiz.',
    responsiblePerson: 'Abdurashid Karimov',
    statusBadge: 'Recommended',
    badgeStyle: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    accentColor: 'emerald',
    rating: 4.9
  },
  {
    id: 'p2',
    name: 'Lezzet Catering',
    category: 'Corporate Catering',
    capacity: '2–1000 Employees',
    location: 'Tashkent',
    phone: '+998 90 120 77 88',
    email: 'info@lezzet.uz',
    website: 'lezzet.uz',
    instagram: '@lezzet_catering_uz',
    address: 'Toshkent sh., Chilonzor tumani, Bunyodkor shoh koʻchasi, 42-uy',
    size: 'Yirik',
    tags: ['Breakfast', 'Lunch', 'Dinner', 'Own Production Facility', 'Free Tasting'],
    description: 'Har qanday oʻlchamdagi korxonalar uchun 1000 nafargacha xodimni qamrab oluvchi professional korporativ ovqatlanish tizimi. Shaxsiy zamonaviy ishlab chiqarish sexi va bepul taʼm tatib koʻrish xizmati.',
    responsiblePerson: 'Madina Shadiyeva',
    statusBadge: 'Enterprise Choice',
    badgeStyle: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    accentColor: 'indigo',
    rating: 4.8
  },
  {
    id: 'p3',
    name: 'TAYYOR OBED',
    category: 'Halal Office Lunches',
    price: 'from 40,000 UZS',
    location: 'Tashkent',
    phone: '+998 93 335 11 22',
    email: 'hello@tayyorobed.uz',
    website: 'tayyorobed.uz',
    instagram: '@tayyor_obed',
    address: 'Toshkent sh., Yunusobod tumani, Amir Temur shoh koʻchasi, 82',
    size: 'Oʻrtacha',
    tags: ['Halol Certified', 'Homemade Taste', 'Corporate Packages', 'Daily Delivery'],
    description: 'Uzbek oilaviy va milliy tansiq taomlarining ajoyib ifori. 100% Halol sertifikatiga ega boʻlib, uyingizdagidek shirin, arzon va qaynoq tushliklarni korporativ paketlarda bevosita ofisingizga yetkazamiz.',
    responsiblePerson: 'Elyorbek Toʻrayev',
    statusBadge: 'Best Price',
    badgeStyle: 'bg-amber-100 text-amber-800 border-amber-200',
    accentColor: 'amber',
    rating: 4.7
  },
  {
    id: 'p4',
    name: '24Stroy Catering',
    category: 'Industrial Catering',
    location: 'Tashkent viloyati',
    phone: '+998 97 740 00 11',
    email: 'stroy@catering24.uz',
    website: 'stroycatering.uz',
    instagram: '@24stroy_catering',
    address: 'Toshkent viloyati, Zangiota tumani, Eko Ofis, 15',
    size: 'Yirik',
    tags: ['Hot Meals', 'Weekly Menu', 'Construction Sites', 'Thermal Containers'],
    description: 'Sanoat obʼyektlari, zavodlar va qurilish maydonlaridagi ishchilar uchun maxsus tashkil etiladigan ogʻir xizmat toʻlaqonli cateringi. Taomlar ozuqaviyligi saqlangan holda termo-konteynerlarda yetkaziladi.',
    responsiblePerson: 'Rustam Shermatov',
    statusBadge: 'Industrial Leader',
    badgeStyle: 'bg-orange-100 text-orange-800 border-orange-200',
    accentColor: 'orange',
    rating: 4.6
  },
  {
    id: 'p5',
    name: 'Healthy Food',
    category: 'Healthy Office Nutrition',
    price: '80,000 UZS/day',
    location: 'Tashkent',
    phone: '+998 95 301 99 00',
    email: 'diet@healthyfood.uz',
    website: 'healthyfood.uz',
    instagram: '@healthy_food_tashkent',
    address: 'Toshkent sh., Yakkasaroy tumani, Bobur koʻchasi, 12-B',
    size: 'Kichik',
    tags: ['Healthy Meals', 'Corporate Program', 'Diet Planning', 'Premium Ingredients'],
    description: 'Ofis ishchilari uchun dushanbadan juma kunigacha moʻljallangan kam kaloriyali va fitnes ratsionlari. Mutaxassis diyetologlar maslahati hamda har bir taom qutisida aniq kaloriya belgilari bor.',
    responsiblePerson: 'Lola Karimova',
    statusBadge: 'Health Choice',
    badgeStyle: 'bg-teal-100 text-teal-800 border-teal-200',
    accentColor: 'teal',
    rating: 4.9
  },
  {
    id: 'p6',
    name: 'FoodStar',
    category: 'Office Meal Boxes',
    location: 'Tashkent',
    phone: '+998 71 209 88 11',
    email: 'star@foodstar.uz',
    website: 'foodstar.uz',
    instagram: '@foodstar_boxes',
    address: 'Toshkent sh., Shayxontohur tumani, Labzak koʻchasi, 6-uy',
    size: 'Oʻrtacha',
    tags: ['3 Meal Boxes', 'Free Delivery', 'Corporate Packages', 'Office Program'],
    description: 'Biznes tadbirlari, kofe-breyk va maxsus uchrashuvlar uchun chiroyli qadoqlangan, kuryersiz xonaga kiruvchi 3 taomli mualliflik qutilari. Ofis sharoitida minimal chiqindi va maksimal estetika.',
    responsiblePerson: 'Kamoliddin Moʻminov',
    statusBadge: 'Premium Pack',
    badgeStyle: 'bg-purple-100 text-purple-800 border-purple-200',
    accentColor: 'purple',
    rating: 4.5
  }
];

const generateExtendedProviders = (): ProviderCompany[] => {
  const list = [...BASE_PROVIDERS];
  const uzbekNames = [
    'Toshkent', 'Chilonzor', 'Yunusobod', 'Samarqand', 'Buxoro', 'Andijon', 'Fargʻona', 'Zarafshon', 'Oltin',
    'Milliy', 'Premium', 'Elite', 'Sherdor', 'Gourmet', 'Grand', 'Apex', 'Eco', 'Healthy', 'Royal', 'Biznes'
  ];
  const suffixes = [
    'Catering', 'Lunches', 'Oshxonasi', 'Food', 'Kitchen', 'Hub', 'Banquets', 'Meals', 'Taomlari', 'Express'
  ];
  const categories = [
    'Corporate Lunch Delivery', 'Corporate Catering', 'Halal Office Lunches', 'Industrial Catering',
    'Healthy Office Nutrition', 'Office Meal Boxes', 'Premium Event Dining', 'VIP Catering Services'
  ];
  const sizes: ('Kichik' | 'Oʻrtacha' | 'Yirik')[] = ['Kichik', 'Oʻrtacha', 'Yirik'];
  const baseTags = [
    'Office Lunches', 'Industrial Facilities', 'Daily Menu', 'Free Delivery', 'Breakfast', 'Lunch', 'Dinner',
    'Own Production Facility', 'Free Tasting', 'Halol Certified', 'Homemade Taste', 'Corporate Packages',
    'Daily Delivery', 'Hot Meals', 'Weekly Menu', 'Construction Sites', 'Thermal Containers', 'Healthy Meals',
    'Corporate Program', 'Diet Planning', 'Premium Ingredients', '3 Meal Boxes', 'VIP Buffet', 'Sweet Endings'
  ];
  const people = [
    'Jasur Alimov', 'Elena Petrova', 'Aziz Mansurov', 'Shirin Qodirova', 'Farrux Toʻrayev', 'Sitora Aliyeva',
    'Diyor Baxtiyorov', 'Lola Karimova', 'Abdurashid Karimov', 'Madina Shadiyeva', 'Rustam Shermatov'
  ];
  const locations = ['Tashkent', 'Tashkent', 'Samarkand', 'Bukhara'];

  const loremBase = [
    "Ofis xodimlari uchun mukammal mo'ljallangan, har kuni yangi ingredientlardan tayyorlangan issiq taomlar to'plami.",
    "Korporativ tadbirlar, kofe-breyklar va tantanalar uchun VIP darajadagi banket xizmatlari.",
    "Sog'lom hayot tarzi tarafdorlari uchun diyetik va kam kaloriyali taomlar tizimi.",
    "Zavod va yirik sanoat korxonalari uchun maxsus termo-konteynerlarda yetkaziladigan to'yimli tushliklar.",
    "Zamonaviy startap va texnologik kompaniyalar uchun yoshbop va kreativ boks-oshxonalar, trenddagi fast-fud va fitnes salatlari."
  ];

  for (let i = 1; i <= 114; i++) {
    const parentName = uzbekNames[i % uzbekNames.length];
    const suffix = suffixes[(i * 3) % suffixes.length];
    const name = `${parentName} ${suffix}`;
    const id = `p-ext-${i}`;
    const category = categories[(i * 7) % categories.length];
    const size = sizes[(i * 11) % sizes.length];
    const location = locations[(i * 2) % locations.length];
    const phone = `+998 90 ${300 + (i % 700)} ${String(1000 + i).substring(0, 4)}`;
    const email = `contact@${name.toLowerCase().replace(/\s+/g, '')}.uz`;
    const website = `${name.toLowerCase().replace(/\s+/g, '')}.uz`;
    const instagram = `@${name.toLowerCase().replace(/\s+/g, '')}`;
    const address = `${location} sh., Yunusobod tumani, ${i * 4}-kvartal, ${i + 5}-uy`;
    
    const tagsCount = 3 + (i % 2);
    const tagsSet = new Set<string>();
    while (tagsSet.size < tagsCount) {
      tagsSet.add(baseTags[(i + tagsSet.size * 3) % baseTags.length]);
    }
    const tags = Array.from(tagsSet);
    const description = loremBase[i % loremBase.length] + ` Biznesingiz uchun professional xondoshlik va yetkazish.`;
    const responsiblePerson = people[(i * 13) % people.length];
    const rating = Math.round((4.2 + (i % 9) * 0.1) * 10) / 10;

    let statusBadge = undefined;
    let badgeStyle = undefined;
    let accentColor = undefined;

    if (i % 10 === 0) {
      statusBadge = 'Top Seller';
      badgeStyle = 'bg-rose-100 text-rose-800 border-rose-200';
      accentColor = 'rose';
    } else if (i % 10 === 3) {
      statusBadge = 'Eco Friendly';
      badgeStyle = 'bg-teal-100 text-teal-800 border-teal-200';
      accentColor = 'teal';
    } else if (i % 10 === 7) {
      statusBadge = 'Premium Choice';
      badgeStyle = 'bg-purple-100 text-purple-800 border-purple-200';
      accentColor = 'purple';
    }

    list.push({
      id,
      name,
      category,
      location,
      phone,
      email,
      website,
      instagram,
      address,
      size,
      tags,
      description,
      responsiblePerson,
      statusBadge,
      badgeStyle,
      accentColor,
      rating: Math.min(5.0, rating)
    });
  }
  return list;
};

const PROVIDERS_DATA: ProviderCompany[] = generateExtendedProviders();

const List = (reactWindow as any).FixedSizeList || (reactWindow as any).default?.FixedSizeList || (reactWindow as any).default || (reactWindow as any);
const isListValid = typeof List === 'function' || (List && (typeof (List as any).render === 'function' || typeof (List as any).type === 'function' || (List as any).$$typeof !== undefined));

const getTagIcon = (tag: string) => {
  const t = tag.toLowerCase().trim();
  if (t.includes('free delivery') || t.includes('delivery')) return <Truck className="w-3 h-3" />;
  if (t.includes('corporate') || t.includes('enterprise')) return <Briefcase className="w-3 h-3" />;
  if (t.includes('lunch') || t.includes('meal') || t.includes('menu') || t.includes('breakfast') || t.includes('dinner') || t.includes('buffet') || t.includes('food') || t.includes('obed')) return <Utensils className="w-3 h-3" />;
  if (t.includes('health') || t.includes('diet') || t.includes('fit')) return <Apple className="w-3 h-3" />;
  if (t.includes('halal') || t.includes('halol')) return <ShieldCheck className="w-3 h-3" />;
  if (t.includes('premium') || t.includes('crown') || t.includes('vip') || t.includes('star') || t.includes('elite')) return <Crown className="w-3 h-3" />;
  if (t.includes('industrial') || t.includes('facilit') || t.includes('site') || t.includes('stroy')) return <Factory className="w-3 h-3" />;
  if (t.includes('event') || t.includes('calendar') || t.includes('program') || t.includes('weekly')) return <CalendarDays className="w-3 h-3" />;
  if (t.includes('capacity') || t.includes('employ') || t.includes('client') || t.includes('people')) return <Users className="w-3 h-3" />;
  if (t.includes('24/7') || t.includes('service') || t.includes('daily') || t.includes('always')) return <Clock className="w-3 h-3" />;
  return null;
};

const tabIcons: Record<string, React.ReactNode> = {
  dashboard: <LayoutDashboard className="w-3.5 h-3.5" />,
  providers: <Building2 className="w-3.5 h-3.5" />,
  analytics: <BarChart3 className="w-3.5 h-3.5" />,
  orders: <ShoppingBag className="w-3.5 h-3.5" />,
  settings: <Settings className="w-3.5 h-3.5" />
};

export default function CateringOrderPage() {
  // Client-side local memory cache for AI recommendations to ensure instantaneous reuse (~0ms latency)
  const clientRecommendCache = useRef<Record<string, { provider: string; confidenceScore: number; reason: string }>>({});

  // Section 1: Inputs & Recommendation States
  const [employeeCount, setEmployeeCount] = useState<number>(100);
  const [budgetPerEmployee, setBudgetPerEmployee] = useState<number>(45000);
  const [foodPreference, setFoodPreference] = useState<string>('Standard');
  const [deliveryLocation, setDeliveryLocation] = useState<string>('Toshkent, Mirzo Ulugbek');
  
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiRecommendation, setAiRecommendation] = useState<{
    provider: string;
    confidenceScore: number;
    reason: string;
  } | null>({
    provider: "TakeEat",
    confidenceScore: 96,
    reason: "Toshkent bo‘ylab to‘liq bepul va tezkor yetkazib berish xizmati. 50-300 xodimga mo‘ljallangan qulay va arzon korporativ menyular. Katta ofislar uchun beqiyos tajribaga ega bo‘lib, siz kiritgan byudjetga mos yuqori sifat ta’minlaydi."
  });

  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('Barchasi');
  const [selectedSize, setSelectedSize] = useState<string>('Barchasi');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 6;

  // Filter application logic - memoized for performance optimization
  const filteredProviders = useMemo(() => {
    return PROVIDERS_DATA.filter(provider => {
      const matchesSearch = 
        provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        provider.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        provider.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        provider.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesTag = selectedTag === 'Barchasi' || provider.tags.includes(selectedTag);
      const matchesSize = selectedSize === 'Barchasi' || provider.size === selectedSize;

      return matchesSearch && matchesTag && matchesSize;
    });
  }, [searchQuery, selectedTag, selectedSize]);

  // Virtualization States
  const [isVirtualized, setIsVirtualized] = useState<boolean>(true);
  const [containerWidth, setContainerWidth] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      return Math.min(1100, window.innerWidth - 48);
    }
    return 1100;
  });
  const gridContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gridContainerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (entries && entries[0]) {
        setContainerWidth(entries[0].contentRect.width);
      }
    });
    observer.observe(gridContainerRef.current);
    return () => {
      observer.disconnect();
    };
  }, [gridContainerRef]);

  const columnsCount = useMemo(() => {
    if (containerWidth < 640) return 1;
    if (containerWidth < 1024) return 2;
    return 3;
  }, [containerWidth]);

  const chunkedProviders = useMemo(() => {
    const chunks = [];
    for (let i = 0; i < filteredProviders.length; i += columnsCount) {
      chunks.push(filteredProviders.slice(i, i + columnsCount));
    }
    return chunks;
  }, [filteredProviders, columnsCount]);

   // Contact / Order Modal State
  const [selectedCompanyForDetails, setSelectedCompanyForDetails] = useState<ProviderCompany | null>(null);
  const [selectedCompanyForOrder, setSelectedCompanyForOrder] = useState<ProviderCompany | null>(null);
  const [isOrderSubmitted, setIsOrderSubmitted] = useState<boolean>(false);
  const [orderDate, setOrderDate] = useState<string>('');
  const [comments, setComments] = useState<string>('');

  // Dashboard state & Orders history
  const [dashboardTab, setDashboardTab] = useState<string>('dashboard');
  const [ordersList, setOrdersList] = useState([
    { id: 'LZO-849204', date: '2026-06-01', provider: 'TakeEat', employees: 120, budget: 45000, status: 'Active', total: '27,000,000 UZS' },
    { id: 'LZO-715302', date: '2026-05-28', provider: 'Lezzet Catering', employees: 80, budget: 55000, status: 'Completed', total: '22,000,500 UZS' },
    { id: 'LZO-394019', date: '2026-05-15', provider: 'Healthy Food', employees: 25, budget: 80000, status: 'Completed', total: '10,000,000 UZS' }
  ]);

  // Unique tags list extracted dynamically - memoized for zero redundant executions
  const allUniqueTags = useMemo(() => {
    return ['Barchasi', ...Array.from(new Set(PROVIDERS_DATA.flatMap(p => p.tags)))];
  }, []);

  // Paginated item calculations - memoized
  const totalPages = useMemo(() => {
    return Math.ceil(filteredProviders.length / itemsPerPage);
  }, [filteredProviders.length, itemsPerPage]);

  const paginatedProviders = useMemo(() => {
    return filteredProviders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredProviders, currentPage, itemsPerPage]);

  // Dynamic AI Recommendation Trigger - Optimized caching execution with instant timeout replay
  const handleGetRecommendation = async () => {
    const cacheKey = `${employeeCount}-${budgetPerEmployee}-${foodPreference}-${deliveryLocation.trim().toLowerCase()}`;
    
    if (clientRecommendCache.current[cacheKey]) {
      setIsAiLoading(true);
      // Brief loading flicker for user-interaction feedback on instant actions
      setTimeout(() => {
        setAiRecommendation(clientRecommendCache.current[cacheKey]);
        setIsAiLoading(false);
      }, 100);
      return;
    }

    setIsAiLoading(true);
    setAiRecommendation(null);
    try {
      const response = await fetch('/api/ai/catering-recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employees: employeeCount,
          budget: budgetPerEmployee,
          preference: foodPreference,
          location: deliveryLocation
        })
      });
      const data = await response.json();
      if (data && data.provider) {
        const result = {
          provider: data.provider,
          confidenceScore: data.confidenceScore || 95,
          reason: data.reason
        };
        clientRecommendCache.current[cacheKey] = result;
        setAiRecommendation(result);
      } else {
        // Fallback safety
        const fallback = {
          provider: "TakeEat",
          confidenceScore: 94,
          reason: "Toshkent ofislari ehtiyojlariga mos keluvchi bepul yetkazish, tezkor milliy va xorijiy taomlar porsiyasi."
        };
        clientRecommendCache.current[cacheKey] = fallback;
        setAiRecommendation(fallback);
      }
    } catch (e) {
      console.error(e);
      // Simulated fallback locally
      const localFallback = {
        provider: "TakeEat",
        confidenceScore: 92,
        reason: "Aloqa uzildi, biroq tizim TakeEat kompaniyasini bepul kuryerlik xizmati sababli eng ishonchli deb topdi."
      };
      clientRecommendCache.current[cacheKey] = localFallback;
      setAiRecommendation(localFallback);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Order submission
  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsOrderSubmitted(true);
    
    // Add new order to ordersList
    const newOrder = {
      id: `LZO-${Math.floor(Math.random() * 900000) + 100000}`,
      date: orderDate || new Date().toISOString().split('T')[0],
      provider: selectedCompanyForOrder?.name || 'Unspecified',
      employees: employeeCount,
      budget: budgetPerEmployee,
      status: 'Active',
      total: `${(employeeCount * budgetPerEmployee * 5).toLocaleString()} UZS` // default 5 days
    };
    
    setOrdersList(prev => [newOrder, ...prev]);

    setTimeout(() => {
      setIsOrderSubmitted(false);
      setSelectedCompanyForOrder(null);
      setOrderDate('');
      setComments('');
      // Navigate to orders tab so they see it
      setDashboardTab('orders');
    }, 2500);
  };

  // Dynamic Tag Color Helper
  const getAccentColorsStyles = (color?: string) => {
    switch (color) {
      case 'indigo':
        return 'text-indigo-600 bg-indigo-50 border-indigo-150';
      case 'amber':
        return 'text-amber-600 bg-amber-50 border-amber-150';
      case 'orange':
        return 'text-orange-600 bg-orange-50 border-orange-150';
      case 'teal':
        return 'text-teal-600 bg-teal-50 border-teal-150';
      case 'purple':
        return 'text-purple-600 bg-purple-50 border-purple-150';
      default:
        return 'text-emerald-600 bg-emerald-50 border-emerald-150';
    }
  };

  return (
    <div className="bg-[#FAFBFD] min-h-screen text-slate-800 pb-20 px-4 md:px-8 py-8 md:py-10" id="smart-platform-container">
      {/* New Header */}
      <div className="max-w-7xl mx-auto mb-8 bg-white/80 backdrop-blur-md rounded-[24px] border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-tr from-[#0F5132] to-emerald-600 text-white rounded-[16px] flex items-center justify-center shrink-0 shadow-sm shadow-[#0F5132]/15">
              <UtensilsCrossed className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight leading-none font-display">
                Lazzo Catering AI
              </h1>
              <p className="text-slate-500 text-xs md:text-sm font-semibold mt-1.5">
                Smart Corporate Catering Management Platform
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs (Right Side) */}
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl border border-slate-100 self-start md:self-auto">
          {['Dashboard', 'Providers', 'Analytics', 'Orders', 'Settings'].map((tab) => {
            const isActive = dashboardTab === tab.toLowerCase();
            return (
              <button
                key={tab}
                onClick={() => setDashboardTab(tab.toLowerCase())}
                className={`px-4 py-2 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#0F5132] text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                {tabIcons[tab.toLowerCase()]}
                <span>{tab}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STATISTICS CARDS - Visible on Dashboard tab */}
      {dashboardTab === 'dashboard' && (
        <div className="max-w-7xl mx-auto mb-8 grid grid-cols-2 lg:grid-cols-4 gap-4" id="stats-widget-container">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div>
              <span className="block text-[10px] text-slate-400 font-black uppercase tracking-wider">Jami Provayderlar</span>
              <span className="text-2xl md:text-3xl font-black text-slate-800 font-display mt-0.5 block">24 ta</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Building2 className="w-5 h-5 stroke-[2]" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div>
              <span className="block text-[10px] text-slate-400 font-black uppercase tracking-wider">Korporativ Taʼminotchilar</span>
              <span className="text-2xl md:text-3xl font-black text-slate-800 font-display mt-0.5 block">9 ta</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Briefcase className="w-5 h-5 stroke-[2]" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div>
              <span className="block text-[10px] text-slate-400 font-black uppercase tracking-wider">Sog'lom Ovqat (Dietik)</span>
              <span className="text-2xl md:text-3xl font-black text-slate-800 font-display mt-0.5 block">11 ta</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Apple className="w-5 h-5 stroke-[2]" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div>
              <span className="block text-[10px] text-slate-400 font-black uppercase tracking-wider">Premium Darajadagilar</span>
              <span className="text-2xl md:text-3xl font-black text-slate-800 font-display mt-0.5 block">5 ta</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Crown className="w-5 h-5 stroke-[2]" />
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1: AI Recommendation Panel */}
      {dashboardTab === 'dashboard' && (
        <div className="max-w-7xl mx-auto mb-14" id="section-ai-recommendation">
        <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm p-6 md:p-8 relative overflow-hidden">
          {/* Subtle decorations */}
          <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/5 rounded-full filter blur-3xl -z-10"></div>
          <div className="absolute left-1/3 bottom-0 w-80 h-80 bg-orange-500/5 rounded-full filter blur-3xl -z-10"></div>

          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-gradient-to-tr from-[#0F5132] to-emerald-500 text-white rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 font-display">
              Smart AI Recommendation Engine
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Input Form Column */}
            <div className="lg:col-span-5 bg-slate-50/50 p-5 md:p-6 rounded-2xl border border-slate-100 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <span>1. Ofis Ma'lumotlarini Kiriting</span>
              </h3>

              {/* Number of employees */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 flex justify-between">
                  <span>Xodimlar Soni</span>
                  <span className="text-[#0F5132] font-black">{employeeCount} nafar</span>
                </label>
                <div className="relative">
                  <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="range" 
                    min="10" 
                    max="1000" 
                    value={employeeCount}
                    onChange={(e) => setEmployeeCount(parseInt(e.target.value))}
                    className="w-full accent-[#0F5132] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1">
                    <span>10 nafar</span>
                    <span>1000 nafar</span>
                  </div>
                </div>
              </div>

              {/* Budget per employee */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 flex justify-between">
                  <span>Bir Xodimga Kunlik Byudjet</span>
                  <span className="text-orange-500 font-black">{budgetPerEmployee.toLocaleString()} UZS</span>
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="range" 
                    min="25000" 
                    max="150000" 
                    step="5000"
                    value={budgetPerEmployee}
                    onChange={(e) => setBudgetPerEmployee(parseInt(e.target.value))}
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1">
                    <span>25,000 UZS</span>
                    <span>150,000 UZS</span>
                  </div>
                </div>
              </div>

              {/* Preference Toggle & Location Input */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">Taom afzalligi</label>
                  <select
                    value={foodPreference}
                    onChange={(e) => setFoodPreference(e.target.value)}
                    className="w-full text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                  >
                    <option value="Healthy">Sog'lom (Dietik)</option>
                    <option value="Standard">Standart</option>
                    <option value="Premium">Premium</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5">Yetkazib berish manzili</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input 
                      type="text"
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      className="w-full text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                      placeholder="Toshkent, Mirzo Ulug'bek"
                    />
                  </div>
                </div>
              </div>

              {/* AI Trigger Button */}
              <button
                type="button"
                onClick={handleGetRecommendation}
                disabled={isAiLoading}
                className="w-full py-3 bg-gradient-to-r from-[#0F5132] to-emerald-600 hover:from-emerald-700 hover:to-[#0F5132] text-white text-xs font-black rounded-xl shadow-xs hover:shadow-md transition-all uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300 animate-spin" />
                <span>AI Tavsiyani Olish</span>
              </button>
            </div>

            {/* AI Recommendation Result Column */}
            <div className="lg:col-span-7 flex flex-col justify-between h-full min-h-[280px]">
              <AnimatePresence mode="wait">
                {isAiLoading ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col items-center justify-center py-12 text-center"
                    key="shimmer-loading"
                  >
                    <div className="relative w-16 h-16 mb-4">
                      <div className="absolute inset-0 border-4 border-[#0F5132]/20 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-[#0F5132] border-t-transparent rounded-full animate-spin"></div>
                      <Sparkles className="w-6 h-6 text-orange-500 animate-bounce absolute top-5 left-5" />
                    </div>
                    <p className="text-slate-600 font-black text-sm animate-pulse font-display">
                      Sun'iy Intellekt ma'lumotlarni tahlil qilmoqda...
                    </p>
                    <p className="text-slate-400 text-xs mt-1">Lazzo bozordagi barcha catering takliflarini tekshirmoqda</p>
                  </motion.div>
                ) : aiRecommendation ? (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                    key="rec-results"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0F5132]/5 p-4 rounded-2xl border border-[#0F5132]/10">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#0F5132]">Recommended Provider</span>
                        <h4 className="text-xl md:text-2xl font-black text-slate-900 font-display flex items-center gap-2 mt-0.5">
                          <span>{aiRecommendation.provider}</span>
                          <CheckCircle className="w-5 h-5 text-emerald-600 fill-white" />
                        </h4>
                      </div>
                      
                      <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl px-4 py-2 text-center shrink-0">
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-orange-100">Confidence Score</span>
                        <span className="text-xl font-black font-display">{aiRecommendation.confidenceScore}%</span>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-3 shadow-xs">
                      <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-orange-500" />
                        <span>AI Tahlili Va Tavsiyasi</span>
                      </h5>
                      <p className="text-slate-600 text-sm md:text-base leading-relaxed font-semibold">
                        {aiRecommendation.reason}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                        <span className="block text-[10px] text-slate-400 font-bold uppercase">Xodimlar limiti</span>
                        <span className="text-xs font-extrabold text-[#0F5132]">Yaroqli ofislar</span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                        <span className="block text-[10px] text-slate-400 font-bold uppercase">Xizmatlar</span>
                        <span className="text-xs font-extrabold text-orange-500">Kafolatlangan bepul</span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                        <span className="block text-[10px] text-slate-400 font-bold uppercase">Reytingi</span>
                        <span className="text-xs font-extrabold text-slate-800">4.9 / 5.0</span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                        <span className="block text-[10px] text-slate-400 font-bold uppercase">Sifat</span>
                        <span className="text-xs font-extrabold text-[#0F5132]">A+ Klas</span>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                      <button
                        onClick={() => {
                          const matched = PROVIDERS_DATA.find(p => p.name === aiRecommendation.provider);
                          if (matched) setSelectedCompanyForDetails(matched);
                        }}
                        className="px-5 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        Batafsil ma'lumot
                      </button>
                      <button
                        onClick={() => {
                          const matched = PROVIDERS_DATA.find(p => p.name === aiRecommendation.provider);
                          if (matched) setSelectedCompanyForOrder(matched);
                        }}
                        className="px-6 py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl text-xs font-black hover:shadow-md transition-all cursor-pointer"
                      >
                        Buyurtma berish
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400" key="empty-prompt">
                    <Sparkles className="w-10 h-10 text-slate-300 mb-2 stroke-[1.5]" />
                    <p className="text-sm font-bold">Ofisingiz uchun eng yaxshi catering provayderini bilmoqchimisiz?</p>
                    <p className="text-xs mt-0.5">Chap tomondagi ko'rsatkichlarni o'zgartirib bepul AI hisobotining birini bosing.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* SECTION 2: Corporate Catering Providers (Search & Grid) */}
      {(dashboardTab === 'dashboard' || dashboardTab === 'providers') && (
        <div className="max-w-7xl mx-auto mb-16" id="section-providers">
        
        {/* Top filter section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-6 rounded-[24px] border border-slate-100 shadow-xs mb-8">
          <div className="space-y-1">
            <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight font-display flex items-center gap-2">
              <Building2 className="w-6 h-6 text-[#0F5132]" />
              <span>Hamkor Catering Kompaniyalari</span>
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm font-semibold">Buyurtma berish va yetkazish xizmatlari uchun mavjud ishonchli hamkorlar</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto lg:max-w-2xl">
            {/* Search Box */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input 
                type="text"
                placeholder="Provayderlarni izlash..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs font-bold pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F5132]/10 focus:border-[#0F5132] text-slate-700 font-medium transition-all placeholder:text-slate-400"
              />
            </div>

            {/* Filter by Tag */}
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full text-xs font-bold bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#0F5132]/10 cursor-pointer"
            >
              {allUniqueTags.map(tag => (
                <option key={tag} value={tag}>Tag: {tag}</option>
              ))}
            </select>

            {/* Filter by Size */}
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="w-full text-xs font-bold bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#0F5132]/10 cursor-pointer"
            >
              <option value="Barchasi">Hamma o'lchamlar</option>
              <option value="Kichik">Kichik kompaniya</option>
              <option value="Oʻrtacha">Oʻrtacha kompaniya</option>
              <option value="Yirik">Yirik kompaniya</option>
            </select>
          </div>
        </div>

        {/* Toolbar with virtualization indicators */}
        {filteredProviders.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-slate-500 text-xs font-bold mb-5 px-1 gap-3" id="grid-status-toolbar">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Izlash natijasi:</span>
              <span className="bg-[#0F5132]/10 text-[#0F5132] px-2.5 py-0.5 rounded-full font-black text-[11px]">{filteredProviders.length} ta provayder topildi</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-[11px]">Unumdorlik rejimi:</span>
              <div className="inline-flex rounded-lg p-0.5 bg-slate-100 border border-slate-200 gap-0.5">
                <button
                  type="button"
                  onClick={() => setIsVirtualized(true)}
                  className={`px-3 py-1.5 rounded-md text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                    isVirtualized
                      ? 'bg-white text-[#0F5132] shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Zap className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                  <span>Virtual (120+ tezkor)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsVirtualized(false)}
                  className={`px-3 py-1.5 rounded-md text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                    !isVirtualized
                      ? 'bg-white text-[#0F5132] shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <FileText className="w-3 h-3 text-slate-450 shrink-0" />
                  <span>Sahifali</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Grid Layout */}
        {filteredProviders.length === 0 ? (
          <div className="p-12 max-w-4xl mx-auto flex flex-col items-center justify-center text-center py-20 bg-white rounded-[32px] border border-slate-100 shadow-xs">
            <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mb-4">
              <Info className="w-8 h-8 stroke-[1.5]" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-800 mb-1 font-display">Catering provayderi topilmadi</h3>
            <p className="text-slate-400 max-w-xs text-xs font-semibold">Ushbu tag yoki o'lchamdagi hamkorlar hozirda tizimda mavjud emas. Filtrlarni tozalab ko'ring.</p>
          </div>
        ) : (isVirtualized && isListValid) ? (
          <div 
            ref={gridContainerRef} 
            className="w-full bg-slate-50/50 p-4 sm:p-5 rounded-[28px] border border-slate-100 shadow-inner overflow-hidden" 
            id="virtualized-catering-container"
          >
            <div className="mb-3 px-1 flex items-center justify-between">
              <span className="text-[10px] uppercase font-black tracking-wider text-[#0F5132] flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-[#0F5132] inline-block"></span>
                react-window virtualizatsiyasi faol • silliq skrolling
              </span>
              <span className="text-[10px] text-slate-400 font-bold">Pastga yoki yuqoriga skrol qiling (Sifat: A+ Class)</span>
            </div>
            <List
              height={650}
              itemCount={chunkedProviders.length}
              itemSize={columnsCount === 1 ? 520 : 510}
              width="100%"
              className="scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent pr-1"
            >
              {({ index, style }: { index: number; style: React.CSSProperties }) => {
                const rowItems = chunkedProviders[index];
                if (!rowItems) return null;
                const gridStyle = {
                  ...style,
                  display: 'grid',
                  gap: '1.5rem',
                  gridTemplateColumns: `repeat(${columnsCount}, minmax(0, 1fr))`
                };
                return (
                  <div style={gridStyle}>
                    {rowItems.map((provider) => (
                      <motion.div
                        key={provider.id}
                        whileHover={{ y: -6, boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05)" }}
                        className="bg-white rounded-[20px] p-6 border border-slate-100 shadow-xs flex flex-col justify-between transition-all duration-300 relative group overflow-hidden h-[490px]"
                      >
                        {/* Visual Accent Corner Bubble */}
                        <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#0F5132]/5 rounded-full filter blur-xl group-hover:scale-125 transition-all duration-500"></div>

                        <div>
                          {/* Card Header segment */}
                          <div className="flex items-start justify-between gap-1 mb-4 relative z-10">
                            <div>
                              <span className="text-[10px] font-black text-[#FF8F00] uppercase tracking-wider block bg-orange-50/80 border border-orange-100/50 px-2 py-0.5 rounded-lg mb-1.5 w-fit font-semibold">
                                {provider.category}
                              </span>
                              <h3 className="font-extrabold text-slate-900 text-sm md:text-base tracking-tight font-display pr-6 group-hover:text-[#0F5132] transition-colors leading-snug truncate max-w-[200px]" title={provider.name}>
                                {provider.name}
                              </h3>
                            </div>

                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wide border uppercase bg-slate-50 text-slate-500 border-slate-100">
                                {provider.size}
                              </span>
                              {provider.statusBadge && (
                                <span className={`px-2 py-0.5 rounded-lg text-[8.5px] font-black tracking-wide uppercase border ${provider.badgeStyle}`}>
                                  {provider.statusBadge}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Body list of features  */}
                          <div className="space-y-2 mb-4 text-xs text-slate-600 font-semibold border-b border-slate-50 pb-4">
                            <div className="flex items-center gap-2">
                              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{provider.phone}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate text-slate-500 max-w-[150px]">{provider.email}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="text-blue-600 truncate hover:underline max-w-[150px]">{provider.website}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Instagram className="w-3.5 h-3.5 text-[#E1306C] shrink-0" />
                              <span>{provider.instagram}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate text-slate-500 max-w-[150px]" title={provider.address}>{provider.address}</span>
                            </div>
                          </div>

                          {/* Tags Badges Section */}
                          <div className="flex flex-wrap gap-1 mb-4 h-[24px] overflow-hidden">
                            {provider.tags.map(tag => {
                              const tagIcon = getTagIcon(tag);
                              return (
                                <span 
                                  key={tag}
                                  onClick={() => setSelectedTag(tag)}
                                  className={`text-[9px] font-black px-2 py-0.5 rounded-full border cursor-pointer select-none transition-all flex items-center gap-0.5 ${
                                    selectedTag === tag 
                                      ? 'bg-[#0F5132] text-white border-[#0F5132]' 
                                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border-slate-100 hover:text-slate-800'
                                  }`}
                                >
                                  {tagIcon}
                                  <span>{tag}</span>
                                </span>
                              );
                            })}
                          </div>

                          {/* Description Section with clamp and Ellipsis */}
                          <div className="mb-4">
                            <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 italic">
                              "{provider.description}"
                            </p>
                          </div>
                        </div>

                        {/* Footer Segment */}
                        <div className="border-t border-slate-50 pt-3 mt-auto">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold">
                              <Users className="w-3.5 h-3.5 text-[#0F5132]" />
                              <span>Mas'ul:</span>
                              <span className="text-slate-800 font-extrabold text-[10px] truncate max-w-[100px]">{provider.responsiblePerson}</span>
                            </div>

                            <div className="flex items-center gap-1 text-amber-500">
                              <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                              <span className="text-[11px] font-black">{provider.rating || 4.8}</span>
                            </div>
                          </div>

                          {/* Operational Buttons */}
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedCompanyForDetails(provider)}
                              className="py-2.5 px-3 border border-slate-200 text-slate-600 rounded-xl text-xs font-extrabold hover:bg-slate-50 focus:outline-none transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Info className="w-3.5 h-3.5" />
                              <span>Batafsil</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setSelectedCompanyForOrder(provider)}
                              className="py-2.5 px-3 bg-[#0F5132] hover:bg-[#198754] text-white rounded-xl text-xs font-black shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer font-semibold"
                            >
                              <ShoppingCart className="w-3.5 h-3.5" />
                              <span>Buyurtma</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                );
              }}
            </List>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="catering-providers-grid">
              {paginatedProviders.map((provider) => (
                <motion.div
                  key={provider.id}
                  whileHover={{ y: -6, boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05)" }}
                  className="bg-white rounded-[20px] p-6 border border-slate-100 shadow-xs flex flex-col justify-between transition-all duration-300 relative group overflow-hidden"
                >
                  {/* Visual Accent Corner Bubble */}
                  <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#0F5132]/5 rounded-full filter blur-xl group-hover:scale-125 transition-all duration-500"></div>

                  <div>
                    {/* Card Header segment */}
                    <div className="flex items-start justify-between gap-1 mb-4 relative z-10">
                      <div>
                        <span className="text-[10px] font-black text-[#FF8F00] uppercase tracking-wider block bg-orange-50/80 border border-orange-100/50 px-2 py-0.5 rounded-lg mb-1.5 w-fit font-semibold">
                          {provider.category}
                        </span>
                        <h3 className="font-extrabold text-slate-900 text-lg tracking-tight font-display pr-6 group-hover:text-[#0F5132] transition-colors leading-snug">
                          {provider.name}
                        </h3>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wide border uppercase bg-slate-50 text-slate-500 border-slate-100">
                          {provider.size}
                        </span>
                        {provider.statusBadge && (
                          <span className={`px-2 py-0.5 rounded-lg text-[8px] font-extrabold tracking-wide uppercase border ${provider.badgeStyle}`}>
                            {provider.statusBadge}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Body list of features  */}
                    <div className="space-y-2 mb-4 text-xs text-slate-600 font-semibold border-b border-slate-50 pb-4">
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{provider.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate text-slate-500">{provider.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-blue-600 truncate hover:underline">{provider.website}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Instagram className="w-3.5 h-3.5 text-[#E1306C] shrink-0" />
                        <span>{provider.instagram}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate text-slate-500" title={provider.address}>{provider.address}</span>
                      </div>
                    </div>

                    {/* Tags Badges Section */}
                    <div className="flex flex-wrap gap-1 mb-4">
                      {provider.tags.map(tag => {
                        const tagIcon = getTagIcon(tag);
                        return (
                          <span 
                            key={tag}
                            onClick={() => setSelectedTag(tag)}
                            className={`text-[9px] font-black px-2 py-0.5 rounded-full border cursor-pointer select-none transition-all flex items-center gap-0.5 ${
                              selectedTag === tag 
                                ? 'bg-[#0F5132] text-white border-[#0F5132]' 
                                : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border-slate-100 hover:text-slate-800'
                            }`}
                          >
                            {tagIcon}
                            <span>{tag}</span>
                          </span>
                        );
                      })}
                    </div>

                    {/* Description Section with clamp and Ellipsis */}
                    <div className="mb-6">
                      <p className="text-slate-500 text-xs leading-relaxed line-clamp-3 italic">
                        "{provider.description}"
                      </p>
                    </div>
                  </div>

                  {/* Footer Segment */}
                  <div className="border-t border-slate-50 pt-4 mt-auto">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold">
                        <Users className="w-3.5 h-3.5 text-[#0F5132]" />
                        <span>Mas'ul:</span>
                        <span className="text-slate-800 font-extrabold">{provider.responsiblePerson}</span>
                      </div>

                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span className="text-[11px] font-black">{provider.rating || 4.8}</span>
                      </div>
                    </div>

                    {/* Operational Buttons */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCompanyForDetails(provider)}
                        className="py-2.5 px-3 border border-slate-200 text-slate-600 rounded-xl text-xs font-extrabold hover:bg-slate-50 focus:outline-none transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5" />
                        <span>Batafsil</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedCompanyForOrder(provider)}
                        className="py-2.5 px-3 bg-[#0F5132] hover:bg-[#198754] text-white rounded-xl text-xs font-black shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Buyurtma berish</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Pagination Section */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-10" id="catering-pagination-block">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="w-10 h-10 flex items-center justify-center border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>←</span>
                </button>

                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-10 h-10 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      currentPage === i + 1
                        ? 'bg-[#0F5132] text-white shadow-xs'
                        : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="w-10 h-10 flex items-center justify-center border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>→</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
      )}

      {/* SECTION 3: AI Market Analysis & Animated Charts */}
      {(dashboardTab === 'dashboard' || dashboardTab === 'analytics') && (
        <div className="max-w-7xl mx-auto mb-16" id="section-market-analysis">
          <div className="inline-flex items-center gap-2 bg-orange-50 text-orange-700 font-semibold text-xs px-3 py-1 rounded-full mb-3 border border-orange-100">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Uzbekistan Catering Analytics (Hozirgi vaqt: 2026-yil)</span>
          </div>

          {/* Animated Charts Module */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="animated-charts-grid">
          {/* Chart 1: Market Segmentation */}
          <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
              <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                <PieChart className="w-4 h-4 text-[#0F5132]" />
                <span>Bozor Segmentatsiyasi (Toshkent ofislari)</span>
              </h4>
              <span className="text-[10px] font-bold text-slate-400">Ulushi (%)</span>
            </div>
            <div className="flex items-center justify-center h-48 relative">
              {/* Custom SVG Interactive Ring Chart */}
              <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="35" fill="transparent" stroke="#E2E8F0" strokeWidth="12" />
                {/* Segment A (Corporate) - 45% (Stroke-dasharray: 45 * 2.199) */}
                <circle cx="50" cy="50" r="35" fill="transparent" stroke="#0F5132" strokeWidth="12" strokeDasharray="99 220" strokeDashoffset="0" />
                {/* Segment B (Halal) - 25% */}
                <circle cx="50" cy="50" r="35" fill="transparent" stroke="#FF8F00" strokeWidth="12" strokeDasharray="55 220" strokeDashoffset="-99" />
                {/* Segment C (Healthy) - 20% */}
                <circle cx="50" cy="50" r="35" fill="transparent" stroke="#10B981" strokeWidth="12" strokeDasharray="44 220" strokeDashoffset="-154" />
                {/* Segment D (Industrial) - 10% */}
                <circle cx="50" cy="50" r="35" fill="transparent" stroke="#3F51B5" strokeWidth="12" strokeDasharray="22 220" strokeDashoffset="-198" />
              </svg>

              {/* Legends overlay */}
              <div className="space-y-1.5 text-right text-[10px] font-black absolute right-0 top-6">
                <div className="flex items-center gap-1.5 justify-end"><span className="w-2.5 h-2.5 rounded-full bg-[#0F5132] block"></span><span>Korporativ (45%)</span></div>
                <div className="flex items-center gap-1.5 justify-end"><span className="w-2.5 h-2.5 rounded-full bg-orange-500 block"></span><span>Milliy & Halol (25%)</span></div>
                <div className="flex items-center gap-1.5 justify-end"><span className="w-2.5 h-2.5 rounded-full bg-[#10B981] block"></span><span>Sog'lom/Fitness (20%)</span></div>
                <div className="flex items-center gap-1.5 justify-end"><span className="w-2.5 h-2.5 rounded-full bg-indigo-600 block"></span><span>Sanoat/Zavodlar (10%)</span></div>
              </div>
            </div>
          </div>

          {/* Chart 2: Average Meal Pricing */}
          <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
              <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-orange-500" />
                <span>O'rtacha tushlik narxi (UZS)</span>
              </h4>
              <span className="text-[10px] font-bold text-slate-400">Har bir porsiya uchun</span>
            </div>
            {/* Custom SVG Bar Chart */}
            <div className="flex items-end justify-between h-44 px-4 pt-4">
              <div className="flex flex-col items-center gap-2 w-1/4">
                <div className="bg-[#0F5132] w-10 text-center text-white text-[9px] font-black py-0.5 rounded-t-lg transition-all duration-700" style={{ height: '70px' }}>45k</div>
                <span className="text-[10px] font-bold text-slate-500">TakeEat</span>
              </div>
              <div className="flex flex-col items-center gap-2 w-1/4">
                <div className="bg-orange-500 w-10 text-center text-white text-[9px] font-black py-0.5 rounded-t-lg transition-all duration-700" style={{ height: '85px' }}>55k</div>
                <span className="text-[10px] font-bold text-slate-500">Lezzet</span>
              </div>
              <div className="flex flex-col items-center gap-2 w-1/4">
                <div className="bg-[#10B981] w-10 text-center text-white text-[9px] font-black py-0.5 rounded-t-lg transition-all duration-700" style={{ height: '62px' }}>40k</div>
                <span className="text-[10px] font-bold text-slate-500">Tayyor Obed</span>
              </div>
              <div className="flex flex-col items-center gap-2 w-1/4">
                <div className="bg-teal-500 w-10 text-center text-white text-[9px] font-black py-0.5 rounded-t-lg transition-all duration-700" style={{ height: '120px' }}>80k</div>
                <span className="text-[10px] font-bold text-slate-500">Healthy F.</span>
              </div>
            </div>
          </div>

          {/* Chart 3: Corporate Catering Demand */}
          <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
              <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                <LineChart className="w-4 h-4 text-emerald-600" />
                <span>Korporativ Buyurtmalar O'sish Dinamikasi (Yillik)</span>
              </h4>
              <span className="text-[10px] font-bold text-[#0F5132] flex items-center gap-0.5">
                <span className="text-xs">▲</span> +34%
              </span>
            </div>
            {/* Custom Area Curve Plot via SVG */}
            <div className="h-44 relative">
              <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0F5132" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#0F5132" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal reference lines */}
                <line x1="0" y1="20" x2="300" y2="20" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="50" x2="300" y2="50" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="80" x2="300" y2="80" stroke="#F1F5F9" strokeWidth="1" />
                {/* Mountain fill */}
                <path d="M 0 90 Q 50 60 100 70 T 200 40 T 300 15 L 300 100 L 0 100 Z" fill="url(#gradientArea)" />
                {/* Stroke line */}
                <path d="M 0 90 Q 50 60 100 70 T 200 40 T 300 15" fill="none" stroke="#0F5132" strokeWidth="3" />
                {/* Endpoint pulsing dots */}
                <circle cx="300" cy="15" r="4" fill="#FF8F00" />
              </svg>
              <div className="flex justify-between text-[9px] font-bold text-slate-400 mt-2 px-1">
                <span>Yanvar</span>
                <span>Mart</span>
                <span>May</span>
                <span>Iyul</span>
                <span>Sentabr</span>
                <span>Noyabr</span>
              </div>
            </div>
          </div>

          {/* Chart 4: Healthy Food Trend */}
          <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
              <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#10B981]" />
                <span>Sog'lom ovqatlanish trendi (IT jamoalarda)</span>
              </h4>
              <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">High Growth</span>
            </div>
            {/* Custom Animated Path SVG */}
            <div className="h-44 relative">
              <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
                {/* Helper Grid lines */}
                <line x1="0" y1="30" x2="300" y2="30" stroke="#F8FAFC" strokeWidth="1" />
                <line x1="0" y1="70" x2="300" y2="70" stroke="#F8FAFC" strokeWidth="1" />
                
                {/* Orange Trend Line */}
                <path d="M 0 85 C 60 90 120 40 180 50 C 240 60 270 15 300 10" fill="none" stroke="#FF8F00" strokeWidth="3" strokeLinecap="round" />
                <circle cx="180" cy="50" r="3" fill="#0F5132" />
                <circle cx="300" cy="10" r="4" fill="#10B981" />
              </svg>
              <div className="flex justify-between text-[9px] font-bold text-slate-400 mt-2 px-1">
                <span>2023-yil</span>
                <span>2024-yil</span>
                <span>2025-yil</span>
                <span>2026-yil (Hozir)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* SECTION 4: Smart AI Insights */}
      {(dashboardTab === 'dashboard' || dashboardTab === 'analytics') && (
        <div className="max-w-7xl mx-auto mb-16" id="section-ai-insights">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2.5 h-6 bg-[#FF8F00] rounded-full"></div>
          <h3 className="text-xl md:text-2xl font-black text-slate-900 font-display">
            Smart AI Market Insights
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Insight 1 */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs hover:border-emerald-250 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h5 className="font-extrabold text-sm text-slate-900 mb-1.5 leading-snug">Ofis Bozoridagi Yetakchilik</h5>
            <p className="text-slate-500 text-xs leading-relaxed font-semibold">
              TakeEat va Lezzet Catering Toshkentdagi korporativ ofis catering bozori ulushining 65% qismini o‘zaro nazorat qiladi.
            </p>
          </div>

          {/* Insight 2 */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs hover:border-emerald-250 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
              <Sprout className="w-5 h-5" />
            </div>
            <h5 className="font-extrabold text-sm text-slate-900 mb-1.5 leading-snug">IT Sektoridagi Trend</h5>
            <p className="text-slate-500 text-xs leading-relaxed font-semibold">
              Healthy Food (Diyetik ratsion) segmenti IT markazlar, startap jamoalar hamda moliyaviy texnologiya ofislarida juda tez sur'atda o'smoqda.
            </p>
          </div>

          {/* Insight 3 */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs hover:border-emerald-250 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h5 className="font-extrabold text-sm text-slate-900 mb-1.5 leading-snug">Halol Standartining Muhimligi</h5>
            <p className="text-slate-500 text-xs leading-relaxed font-semibold">
              Korporativ mijozlar orasida halol taomlarga bo'lgan kafolatlangan talab o'tgan yilga nisbatan qariyb 45% ga oshgani kuzatildi.
            </p>
          </div>

          {/* Insight 4 */}
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs hover:border-emerald-250 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Zap className="w-5 h-5" />
            </div>
            <h5 className="font-extrabold text-sm text-slate-900 mb-1.5 leading-snug">Uzoq Muddatli Shartnomalar</h5>
            <p className="text-slate-500 text-xs leading-relaxed font-semibold">
              Xodimlar soni 100 tadan ortiq bo'lgan kompaniyalar uzoq muddatli yillik narx barqarorligini ta'minlovchi doimiy shartnomalarni afzal ko'rishadi.
            </p>
          </div>
        </div>
      </div>
      )}

      {/* SECTION 5: Featured Providers (Premium Horizontal Cards) */}
      {(dashboardTab === 'dashboard' || dashboardTab === 'providers') && (
        <div className="max-w-7xl mx-auto mb-16" id="section-featured-providers">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2.5 h-6 bg-[#0F5132] rounded-full"></div>
          <h3 className="text-xl md:text-2xl font-black text-slate-900 font-display">
            Featured Premium Providers
          </h3>
        </div>

        <div className="space-y-4">
          {/* Card 1 - TakeEat */}
          <div className="bg-white border-2 border-amber-200 hover:border-[#0F5132] rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all shadow-md shadow-amber-500/5 relative overflow-hidden">
            <div className="absolute top-0 left-0 bg-[#FF8F00] text-white text-[9px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-br-xl flex items-center gap-1">
              <Award className="w-3 h-3 text-white fill-white/10" />
              <span>GRAND CHAMPION</span>
            </div>
            
            <div className="flex items-start gap-4 mt-2 md:mt-0">
              <div className="w-14 h-14 bg-amber-50 text-amber-500 border border-amber-200 rounded-full flex flex-col items-center justify-center shrink-0">
                <Crown className="w-5 h-5 text-amber-500 fill-amber-500/20" />
                <span className="text-xs font-black leading-none mt-1">#1</span>
              </div>
              <div>
                <h4 className="text-lg md:text-xl font-black text-slate-900 font-display flex items-center gap-2">
                  <span>TakeEat</span>
                  <span className="text-xs bg-emerald-50 text-[#0F5132] border border-emerald-100 font-black px-2 py-0.5 rounded-lg">Best Overall</span>
                </h4>
                <p className="text-slate-550 text-xs md:text-sm font-semibold max-w-xl mt-1 leading-relaxed">
                  Uzbekistan boʻylab eng yaxshi ball bilan korporativ ofis tushlik yetkazib beruvchisi. Yirik ofislarga qulflangan bepul dushanba-juma paketlari bilan mutlaq gʻolib.
                </p>
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-4 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0 shrink-0">
              <div className="text-left md:text-right">
                <span className="block text-[10px] text-slate-400 font-black">OFIS REYTINGI</span>
                <span className="text-lg font-black text-[#0F5132]">4.9 / 5.0 (Vazmin)</span>
              </div>
              <button 
                onClick={() => {
                  const p = PROVIDERS_DATA.find(comp => comp.id === 'p1');
                  if (p) setSelectedCompanyForOrder(p);
                }}
                className="px-5 py-2 bg-[#0F5132] hover:bg-[#198754] text-white text-xs font-black rounded-xl shadow-xs cursor-pointer transition-all"
              >
                Tanlash & Buyurtma
              </button>
            </div>
          </div>

          {/* Card 2 - Lezzet Catering */}
          <div className="bg-white border border-slate-150 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all hover:border-slate-300 relative overflow-hidden">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-slate-50 text-slate-400 border border-slate-200 rounded-full flex flex-col items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-slate-400 fill-slate-400/10 animate-pulse" />
                <span className="text-xs font-black leading-none mt-1">#2</span>
              </div>
              <div>
                <h4 className="text-lg md:text-xl font-black text-slate-900 font-display flex items-center gap-2">
                  <span>Lezzet Catering</span>
                  <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 font-black px-2 py-0.5 rounded-lg">Enterprise Pack</span>
                </h4>
                <p className="text-slate-550 text-xs md:text-sm font-semibold max-w-xl mt-1 leading-relaxed">
                  Zavodlar va 1000 kishigacha bo'lgan yirik ko'p tarmoqli ofislar guruhining ishonchli hamkori. Nonushta, tushlik va doimiy kechki taom yetkazish quvvatiga ega.
                </p>
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-4 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0 shrink-0">
              <div className="text-left md:text-right">
                <span className="block text-[10px] text-slate-400 font-black">QUVVATI</span>
                <span className="text-lg font-black text-indigo-700">1000 nafar +</span>
              </div>
              <button 
                onClick={() => {
                  const p = PROVIDERS_DATA.find(comp => comp.id === 'p2');
                  if (p) setSelectedCompanyForOrder(p);
                }}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer transition-all"
              >
                Tanlash & Buyurtma
              </button>
            </div>
          </div>

          {/* Card 3 - Healthy Food */}
          <div className="bg-white border border-slate-150 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all hover:border-slate-300 relative overflow-hidden">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-teal-50 text-teal-600 border border-teal-200 rounded-full flex flex-col items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-teal-600 fill-teal-600/10" />
                <span className="text-xs font-black leading-none mt-1">#3</span>
              </div>
              <div>
                <h4 className="text-lg md:text-xl font-black text-slate-900 font-display flex items-center gap-2">
                  <span>Healthy Food</span>
                  <span className="text-xs bg-teal-50 text-teal-700 border border-teal-100 font-black px-2 py-0.5 rounded-lg">Diet Expert</span>
                </h4>
                <p className="text-slate-550 text-xs md:text-sm font-semibold max-w-xl mt-1 leading-relaxed">
                  Ofis xizmatida eng toza, diyetik va parhez ratsionlar yetkazuvchisi. IT mutaxassislari va energiyani uzoq saqlashni xohlaydigan xodimlar uchun professional dasturlar.
                </p>
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-4 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0 shrink-0">
              <div className="text-left md:text-right">
                <span className="block text-[10px] text-slate-400 font-black">KUNLIK NARX</span>
                <span className="text-lg font-black text-teal-600">80,000 UZS / kun</span>
              </div>
              <button 
                onClick={() => {
                  const p = PROVIDERS_DATA.find(comp => comp.id === 'p5');
                  if (p) setSelectedCompanyForOrder(p);
                }}
                className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer transition-all"
              >
                Tanlash & Buyurtma
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* SECTION 6: Orders Tab Layout */}
      {dashboardTab === 'orders' && (
        <div className="max-w-7xl mx-auto mb-16" id="orders-dashboard-view">
          <div className="bg-white p-6 md:p-8 rounded-[24px] border border-slate-100 shadow-sm mb-8">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 pb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 font-display flex items-center gap-2 text-[#0F5132]">
                  <FileText className="w-5 h-5 text-[#0F5132] shrink-0" />
                  <span>Faol Korporativ Shartnomalar</span>
                </h3>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">Siz yuborgan korporativ catering so'rovlari va joriy shartnoma statuslari</p>
              </div>
              <button
                onClick={() => setDashboardTab('providers')}
                className="px-4 py-2.5 bg-[#0F5132] hover:bg-[#198754] text-white text-xs font-black rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
              >
                <span>Yangi shartnoma so'rovi</span>
                <span>+</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-semibold text-slate-600 min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Buyurtma ID</th>
                    <th className="py-3 px-4">Sanasi</th>
                    <th className="py-3 px-4">Catering Provayderi</th>
                    <th className="py-3 px-4">Xodimlar Soni</th>
                    <th className="py-3 px-4">Kunlik Budjet</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Summa (Haftalik)</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersList.map((order) => (
                    <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-4 font-mono font-bold text-slate-900">{order.id}</td>
                      <td className="py-4 px-4 text-slate-500">{order.date}</td>
                      <td className="py-4 px-4 font-extrabold text-[#0F5132]">{order.provider}</td>
                      <td className="py-4 px-4">{order.employees} nafar</td>
                      <td className="py-4 px-4">{(order.budget).toLocaleString()} UZS</td>
                      <td className="py-4 px-4">
                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                          order.status === 'Active' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}>
                          {order.status === 'Active' ? 'Faol' : 'Yakunlangan'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right font-black text-slate-800">{order.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 7: Settings Tab Layout */}
      {dashboardTab === 'settings' && (
        <div className="max-w-4xl mx-auto mb-16" id="settings-dashboard-view">
          <div className="bg-white p-6 md:p-8 rounded-[24px] border border-slate-100 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-6">
              <h3 className="text-xl font-black text-slate-900 font-display flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#0F5132]" />
                <span>Enterprise Platforma Sozlamalari</span>
              </h3>
              <p className="text-xs text-slate-400 font-semibold mt-0.5">Lazzo Catering AI boshqaruv parametrlari va integratsiyalar</p>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Card 1: Limits */}
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Catering Chegaralari</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Maksimal Kunlik Budjet (Xodimboshi)</label>
                      <input type="text" className="w-full text-xs font-bold bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0F5132]" defaultValue="150,000 UZS" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Minimal Xodim Soni</label>
                      <input type="text" className="w-full text-xs font-bold bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0F5132]" defaultValue="10 nafar" />
                    </div>
                  </div>
                </div>

                {/* Card 2: Notifications */}
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Avtomatik Xabarnomalar</h4>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer p-1">
                      <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#0F5132] rounded" />
                      <span className="text-xs font-semibold text-slate-700">Yangi tavsiyalar bo'yicha Telegram xabarnoma</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer p-1">
                      <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#0F5132] rounded" />
                      <span className="text-xs font-semibold text-slate-700">Oylik hisobotlarni elektron pochtaga yuborish</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer p-1">
                      <input type="checkbox" className="w-4 h-4 accent-[#0F5132] rounded" />
                      <span className="text-xs font-semibold text-slate-700">Slack integratsiyasi va haftalik menyu e'loni</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100/55 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h5 className="text-xs font-black text-[#0F5132] uppercase">AI Tavsiya Engine Statusi</h5>
                  <p className="text-xs text-slate-500 mt-0.5">Avtomatik o'rganish va model sinxronizatsiyasi faol holatda (Gemini 2.5 Flash)</p>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-[#0F5132] font-black text-[10px] rounded-lg border border-emerald-200 uppercase tracking-wrap shrink-0">
                  Muvaffaqiyatli
                </span>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => alert("Sozlamalar muvaffaqiyatli saqlandi!")}
                  className="px-6 py-2.5 bg-[#0F5132] hover:bg-[#198754] text-white text-xs font-black rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  Sozlamalarni saqlash
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: Batafsil (Company Details Modal dialog) */}
      <AnimatePresence>
        {selectedCompanyForDetails && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" id="details-modal-wrapper">
            
            {/* Backdrop closes */}
            <div className="absolute inset-0" onClick={() => setSelectedCompanyForDetails(null)}></div>

            <motion.div
              initial={{ scale: 0.95, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 30, opacity: 0 }}
              className="bg-white rounded-[24px] shadow-2xl w-full max-w-xl z-20 relative overflow-hidden text-left border border-slate-100"
            >
              {/* Colored header by dynamic theme */}
              <div className="bg-[#0F5132] text-white p-6 relative">
                <button
                  onClick={() => setSelectedCompanyForDetails(null)}
                  className="absolute right-4 top-4 text-white/80 hover:text-white p-1 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <span className="text-[10px] font-extrabold uppercase tracking-widest bg-white/20 border border-white/20 px-3 py-1 rounded-full inline-block mb-2">
                  HAMKOR CATERING PROVAYDERI
                </span>
                <h3 className="text-xl md:text-2xl font-black font-display">{selectedCompanyForDetails.name}</h3>
                <p className="text-emerald-100 text-xs mt-1 font-semibold">{selectedCompanyForDetails.category}</p>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6">
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-2">Xizmat Tavsifi</h4>
                  <p className="text-slate-600 text-xs md:text-sm font-semibold leading-relaxed">
                    {selectedCompanyForDetails.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-2">Bog'lanish Ma'lumotlari</h4>
                    <div className="space-y-1.5 text-xs text-slate-700 font-bold">
                      <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /><span>{selectedCompanyForDetails.phone}</span></p>
                      <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /><span>{selectedCompanyForDetails.email}</span></p>
                      <p className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-slate-400" /><span className="text-blue-600">{selectedCompanyForDetails.website}</span></p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-2">Platforma Profili</h4>
                    <div className="space-y-1.5 text-xs text-slate-700 font-bold">
                      <p className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-slate-400" /><span>Kompaniya Hajmi: <strong>{selectedCompanyForDetails.size}</strong></span></p>
                      <p className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-slate-400" /><span>Mas'ul shaxs: <strong>{selectedCompanyForDetails.responsiblePerson}</strong></span></p>
                      <p className="flex items-center gap-1.5"><Instagram className="w-3.5 h-3.5 text-[#E1306C]" /><span>Insta: <strong className="text-[#E1306C]">{selectedCompanyForDetails.instagram}</strong></span></p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-2">Sifat Ustunliklari va Badge'lar</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCompanyForDetails.tags.map(tag => (
                      <span key={tag} className="bg-emerald-50 text-[#0F5132] border border-emerald-100 text-[10px] font-black px-3 py-1 rounded-full uppercase">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0F5132]" />
                  <div>
                    <h4 className="text-[10px] font-black uppercase text-slate-400">Ishlab chiqarish va yetkazish manzili</h4>
                    <p className="text-slate-600 text-xs font-bold">{selectedCompanyForDetails.address}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex gap-3 justify-end rounded-b-[24px]">
                <button
                  type="button"
                  onClick={() => setSelectedCompanyForDetails(null)}
                  className="px-5 py-2.5 bg-slate-200 text-slate-700 text-xs font-black rounded-xl hover:bg-slate-300 transition-colors cursor-pointer"
                >
                  Yopish
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCompanyForOrder(selectedCompanyForDetails);
                    setSelectedCompanyForDetails(null);
                  }}
                  className="px-6 py-2.5 bg-[#0F5132] text-white text-xs font-black rounded-xl hover:bg-[#198754] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Buyurtma berish</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: Order Registration (Buyurtma Shakli) */}
      <AnimatePresence>
        {selectedCompanyForOrder && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs" id="order-modal-wrapper">
            
            {/* Backdrop closes */}
            <div className="absolute inset-0" onClick={() => !isOrderSubmitted && setSelectedCompanyForOrder(null)}></div>

            <motion.div
              initial={{ scale: 0.95, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 30, opacity: 0 }}
              className="bg-white rounded-[24px] shadow-2xl w-full max-w-lg z-20 relative overflow-hidden text-left border border-slate-100"
            >
              {isOrderSubmitted ? (
                /* Animated Success Message */
                <div className="p-8 text-center space-y-4 py-16">
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 120 }}
                    className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto"
                  >
                    <CheckCircle className="w-12 h-12 stroke-[2.5]" />
                  </motion.div>
                  <h3 className="text-2xl font-black text-slate-900 font-display">Ajoyib, Buyurtma Qabul Qilindi!</h3>
                  <p className="text-slate-500 text-sm font-semibold max-w-sm mx-auto">
                    Smart Office Catering tizimiga sizning buyurtmangiz muvaffaqiyatli kiritildi. <strong>{selectedCompanyForOrder.name}</strong> kompaniyasining mas'ul xodimi <strong>{selectedCompanyForOrder.responsiblePerson}</strong> tez orada ulanish hosil qiladi.
                  </p>
                  <div className="pt-2 text-[10px] font-mono text-[#0F5132] bg-emerald-50 py-1.5 px-3 rounded-lg max-w-fit mx-auto border border-emerald-150">
                    ID: LZO-{Math.floor(Math.random() * 900000) + 100000}
                  </div>
                </div>
              ) : (
                /* Order Inputs form */
                <form onSubmit={handleOrderSubmit}>
                  {/* Form Header */}
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-lg tracking-tight font-display">Shartnomaviy Catering So'rovi</h3>
                      <p className="text-xs text-slate-400 font-semibold mt-0.5">Yuborilmoqda: {selectedCompanyForOrder.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCompanyForOrder(null)}
                      className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Form Inputs */}
                  <div className="p-6 space-y-4">
                    {/* Event Date */}
                    <div>
                      <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Yetkazib berishning boshlanish sanasi</label>
                      <div className="relative">
                        <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          required
                          type="date"
                          value={orderDate}
                          onChange={(e) => setOrderDate(e.target.value)}
                          className="w-full text-xs font-bold pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132] text-slate-700 font-semibold"
                        />
                      </div>
                    </div>

                    {/* Pre-filled specs mirroring AI panel */}
                    <div className="p-4 bg-slate-50/70 border border-slate-100 rounded-xl space-y-2">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Tizim orqali uzatilgan ko'rsatkichlar</span>
                      <div className="grid grid-cols-2 gap-3 text-xs font-bold text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
                          <span>Xodimlar: <span className="text-[#0F5132] font-black">{employeeCount} nafar</span></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
                          <span>Byudjet: <span className="text-[#0F5132] font-black">{budgetPerEmployee.toLocaleString()} UZS</span></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <UtensilsCrossed className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
                          <span>Ratsion: <span className="text-[#0F5132] font-black">{foodPreference}</span></span>
                        </div>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
                          <span className="truncate">Manzil: <span className="text-[#0F5132] font-black truncate">{deliveryLocation}</span></span>
                        </div>
                      </div>
                    </div>

                    {/* Additional comments */}
                    <div>
                      <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Maxsus so'rovlar yoki shartlar</label>
                      <textarea
                        rows={3}
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder="Masalan: Har seshanba palov kelishi shart, allergen mahsulotlar (yong'oq) ishlatilmasin..."
                        className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F5132]/20 focus:border-[#0F5132]"
                      />
                    </div>
                  </div>

                  {/* Submit buttons */}
                  <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex gap-3 justify-end rounded-b-[24px]">
                    <button
                      type="button"
                      onClick={() => setSelectedCompanyForOrder(null)}
                      className="px-5 py-2.5 bg-slate-200 text-slate-700 text-xs font-black rounded-xl hover:bg-slate-300 transition-colors cursor-pointer"
                    >
                      Bekor qilish
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#0F5132] hover:bg-[#198754] text-white text-xs font-black rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Shartnomani tasdiqlash</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

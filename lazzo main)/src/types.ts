export interface FoodItem {
  id: string;
  name: string;
  restaurantId: string;
  restaurantName: string;
  price: number; // in so'm, e.g. 35000
  originalPrice?: number; // for discounts
  discountPercent?: number; // e.g. 38%
  rating: number;
  distance: number; // e.g. 1.2 km
  calories: number;
  image: string;
  category: string;
  description: string;
  isHalol: boolean;
  hotDeal?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  rating: number;
  distance: number; // e.g. 1.5 km
  coverImage: string;
  logo: string;
  categories: string[];
  address: string;
  workingHours: string;
  description: string;
  budget: 'arzon' | 'oʻrtacha' | 'premium';
  isHalol: boolean;
  is24_7: boolean;
  lat: number;
  lng: number;
  foods: FoodItem[];
  hasDelivery?: boolean;
  hasBusinessLunch?: boolean;
  phone?: string;
}

export interface Review {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  date: string;
  comment: string;
}

export interface FilterState {
  searchQuery: string;
  budget: 'barchasi' | 'arzon' | 'ortacha' | 'premium';
  maxDistance: number; // in km
  minRating: number; // e.g. 4.0, 4.5, etc.
  category: string; // e.g. 'barchasi' or specific
  isHalol: boolean;
  is24_7: boolean;
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  avatar: string;
  savedRestaurants: string[]; // Restaurant IDs
  favoriteFoods: string[]; // Food IDs
  reviews: { restaurantName: string; rating: number; text: string; date: string }[];
  address: string;
}

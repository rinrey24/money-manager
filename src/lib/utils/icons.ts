import {
  Briefcase, Gift, TrendingUp, PlusCircle, Utensils, Car, ShoppingBag,
  Receipt, Film, HeartPulse, GraduationCap, MoreHorizontal, Home,
  Zap, Coffee, Book, Dumbbell, Wifi, Smartphone, Shirt, Plane,
  Music, Gamepad, Camera, CreditCard, DollarSign, Wallet, PiggyBank,
  type LucideIcon,
} from "lucide-react-native";

export const categoryIcons = [
  "briefcase", "gift", "trending-up", "plus-circle", "utensils", "car",
  "shopping-bag", "receipt", "film", "heart-pulse", "graduation-cap",
  "more-horizontal", "home", "zap", "coffee", "book", "dumbbell", "wifi",
  "smartphone", "shirt", "plane", "music", "gamepad", "camera",
  "credit-card", "dollar-sign", "wallet", "piggy-bank",
];

const iconMap: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  gift: Gift,
  "trending-up": TrendingUp,
  "plus-circle": PlusCircle,
  utensils: Utensils,
  car: Car,
  "shopping-bag": ShoppingBag,
  receipt: Receipt,
  film: Film,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  "more-horizontal": MoreHorizontal,
  home: Home,
  zap: Zap,
  coffee: Coffee,
  book: Book,
  dumbbell: Dumbbell,
  wifi: Wifi,
  smartphone: Smartphone,
  shirt: Shirt,
  plane: Plane,
  music: Music,
  gamepad: Gamepad,
  camera: Camera,
  "credit-card": CreditCard,
  "dollar-sign": DollarSign,
  wallet: Wallet,
  "piggy-bank": PiggyBank,
};

export function getCategoryIcon(name: string): LucideIcon {
  return iconMap[name] || MoreHorizontal;
}

import {
  Stethoscope, Eye, Brain, MonitorSmartphone, HandHeart, House, PhoneCall, Sun, Activity, HeartHandshake,
  Accessibility, Gift, Info, Users, LifeBuoy, Presentation, UsersRound, Scale, BookOpen, HeartPulse, Sprout,
  ShieldCheck, Handshake, HandCoins, Building2, Landmark, Leaf, Sparkles, Smile, PawPrint, Utensils,
} from 'lucide-react';

// Icon keys stored in the database (Service.icon) map to Lucide components here.
export const ICONS = {
  stethoscope: Stethoscope,
  eye: Eye,
  brain: Brain,
  'monitor-smartphone': MonitorSmartphone,
  'hand-heart': HandHeart,
  home: House,
  'phone-call': PhoneCall,
  sun: Sun,
  activity: Activity,
  'heart-handshake': HeartHandshake,
  accessibility: Accessibility,
  gift: Gift,
  info: Info,
  users: Users,
  'life-buoy': LifeBuoy,
  presentation: Presentation,
  'users-round': UsersRound,
  scale: Scale,
  'book-open': BookOpen,
  'heart-pulse': HeartPulse,
  sprout: Sprout,
  'shield-check': ShieldCheck,
  handshake: Handshake,
  'hand-coins': HandCoins,
  building: Building2,
  landmark: Landmark,
  leaf: Leaf,
  sparkles: Sparkles,
  smile: Smile,
  'paw-print': PawPrint,
  utensils: Utensils,
};

export default function Icon({ name, ...props }) {
  const C = ICONS[name] || HeartHandshake;
  return <C aria-hidden="true" focusable="false" {...props} />;
}

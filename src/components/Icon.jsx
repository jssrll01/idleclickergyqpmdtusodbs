import {
  CupSoda, Coffee, Cookie, UtensilsCrossed, ShoppingBag, Rocket, Truck, Building, Building2, Landmark, Globe,
  Briefcase, Calculator, Megaphone, Cpu, GraduationCap, LayoutDashboard, Store, TrendingUp, Users, Menu, BarChart3,
  Trophy, Target, Gift, CalendarCheck, Settings, Info, Zap, Flame, Star, Crown, Sparkles, Clock, Timer, Coins,
  Wallet, DollarSign, Banknote, PiggyBank, Percent, Lock, Check, X, ChevronRight, ChevronDown, ChevronUp, Plus,
  Minus, Download, Upload, Save, RotateCcw, Trash2, Volume2, VolumeX, Vibrate, Palette, Smartphone, HelpCircle,
  BookOpen, FileText, Shield, Repeat, RefreshCw, MousePointerClick, Hand, Gauge, Activity, Layers, Link2, Cog,
  FlaskConical, Handshake, Heart, User, Circle, AlertTriangle, Award, Medal, Flag, ListChecks, Wifi, WifiOff,
  ArrowUpRight, ArrowRight, Hammer, Lightbulb, Bell, BellOff, Search,
} from 'lucide-react';

const MAP = {
  CupSoda, Coffee, Cookie, UtensilsCrossed, ShoppingBag, Rocket, Truck, Building, Building2, Landmark, Globe,
  Briefcase, Calculator, Megaphone, Cpu, GraduationCap, LayoutDashboard, Store, TrendingUp, Users, Menu, BarChart3,
  Trophy, Target, Gift, CalendarCheck, Settings, Info, Zap, Flame, Star, Crown, Sparkles, Clock, Timer, Coins,
  Wallet, DollarSign, Banknote, PiggyBank, Percent, Lock, Check, X, ChevronRight, ChevronDown, ChevronUp, Plus,
  Minus, Download, Upload, Save, RotateCcw, Trash2, Volume2, VolumeX, Vibrate, Palette, Smartphone, HelpCircle,
  BookOpen, FileText, Shield, Repeat, RefreshCw, MousePointerClick, Hand, Gauge, Activity, Layers, Link2, Cog,
  FlaskConical, Handshake, Heart, User, Circle, AlertTriangle, Award, Medal, Flag, ListChecks, Wifi, WifiOff,
  ArrowUpRight, ArrowRight, Hammer, Lightbulb, Bell, BellOff, Search,
};

export const ICON_NAMES = Object.keys(MAP);

export default function Icon({ name, size = 20, strokeWidth = 2, className, ...rest }) {
  const C = MAP[name] || Circle;
  return <C size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" focusable="false" {...rest} />;
}

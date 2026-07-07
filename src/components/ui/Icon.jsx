/**
 * Icon registry — maps the icon-NAME strings used across our data
 * (categories, payment methods, nav config) to real lucide-react components.
 *
 * Why an explicit map instead of `import * as icons`? Named imports stay
 * tree-shakeable, so the bundle only ships the icons we actually use.
 * To use a new icon anywhere, add one line here.
 */
import {
  // Navigation
  LayoutDashboard, Receipt, ChartPie, CalendarRange, Settings,
  // Category icons
  UtensilsCrossed, Bus, ShoppingCart, ReceiptText, ShoppingBag, Clapperboard,
  Coffee, Fuel, Wrench, HeartPulse, CalendarSync, Shapes,
  // Payment methods
  Banknote, CreditCard, Landmark, Wallet, MoreHorizontal,
  // UI / actions
  Menu, X, Moon, Sun, Plus, Search, Filter, Pencil, Trash2, Check,
  ChevronLeft, ChevronRight, ChevronDown, ArrowUp, ArrowDown, ArrowUpDown,
  AlertTriangle, TrendingUp, TrendingDown, Calendar, Clock, Download, Upload,
  FileText, Star, Tag, PiggyBank, CircleDollarSign, HelpCircle, Info,
  Paperclip, Image, RefreshCw,
} from 'lucide-react'

const REGISTRY = {
  LayoutDashboard, Receipt, ChartPie, CalendarRange, Settings,
  UtensilsCrossed, Bus, ShoppingCart, ReceiptText, ShoppingBag, Clapperboard,
  Coffee, Fuel, Wrench, HeartPulse, CalendarSync, Shapes,
  Banknote, CreditCard, Landmark, Wallet, MoreHorizontal,
  Menu, X, Moon, Sun, Plus, Search, Filter, Pencil, Trash2, Check,
  ChevronLeft, ChevronRight, ChevronDown, ArrowUp, ArrowDown, ArrowUpDown,
  AlertTriangle, TrendingUp, TrendingDown, Calendar, Clock, Download, Upload,
  FileText, Star, Tag, PiggyBank, CircleDollarSign, HelpCircle, Info,
  Paperclip, Image, RefreshCw,
}

/**
 * Renders a lucide icon by name.
 * @param {{ name: string, size?: number, className?: string }} props
 */
export default function Icon({ name, size = 20, className, ...rest }) {
  const Cmp = REGISTRY[name] ?? HelpCircle
  return <Cmp size={size} className={className} {...rest} />
}

/** Names available in the registry — used by the category icon picker later. */
export const AVAILABLE_ICON_NAMES = Object.keys(REGISTRY)

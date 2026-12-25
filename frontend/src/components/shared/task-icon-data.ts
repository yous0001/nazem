import {
  Bike,
  BookOpen,
  Brain,
  Briefcase,
  Calendar,
  Camera,
  Car,
  Clock,
  Code2,
  Coffee,
  Compass,
  Droplets,
  Dumbbell,
  FileText,
  Film,
  Flame,
  Gamepad2,
  Gift,
  GraduationCap,
  Heart,
  Home,
  Languages,
  Laptop,
  Layers,
  Leaf,
  Lightbulb,
  type LucideIcon,
  Mail,
  MessageCircle,
  Moon,
  Music,
  Palette,
  PenTool,
  Phone,
  Plane,
  Rocket,
  ShoppingBag,
  Smile,
  Sparkles,
  Star,
  Sun,
  Target,
  Trophy,
  Users,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';

export type TaskIconCategory = 'all' | 'work' | 'study' | 'life' | 'health' | 'creative';

export interface TaskIconOption {
  id: string;
  label: string;
  color: string;
  category: Exclude<TaskIconCategory, 'all'>;
  Icon: LucideIcon;
}

export const TASK_ICON_CATEGORIES: readonly { id: TaskIconCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'work', label: 'Work' },
  { id: 'study', label: 'Study' },
  { id: 'life', label: 'Life' },
  { id: 'health', label: 'Health' },
  { id: 'creative', label: 'Social' },
];

export const TASK_ICON_OPTIONS: readonly TaskIconOption[] = [
  // Work & Focus
  { id: 'sparkles', label: 'Sparkles', color: '#8b5cf6', category: 'work', Icon: Sparkles },
  { id: 'briefcase', label: 'Work', color: '#6366f1', category: 'work', Icon: Briefcase },
  { id: 'code', label: 'Code', color: '#3b82f6', category: 'work', Icon: Code2 },
  { id: 'laptop', label: 'Laptop', color: '#0ea5e9', category: 'work', Icon: Laptop },
  { id: 'target', label: 'Goal', color: '#ef4444', category: 'work', Icon: Target },
  { id: 'rocket', label: 'Launch', color: '#f97316', category: 'work', Icon: Rocket },
  { id: 'zap', label: 'Quick', color: '#eab308', category: 'work', Icon: Zap },
  { id: 'flame', label: 'Urgent', color: '#f43f5e', category: 'work', Icon: Flame },
  { id: 'lightbulb', label: 'Idea', color: '#f59e0b', category: 'work', Icon: Lightbulb },
  { id: 'trophy', label: 'Win', color: '#d97706', category: 'work', Icon: Trophy },
  { id: 'calendar', label: 'Event', color: '#7c3aed', category: 'work', Icon: Calendar },
  { id: 'clock', label: 'Timer', color: '#64748b', category: 'work', Icon: Clock },

  // Study & Growth
  { id: 'book-open', label: 'Study', color: '#06b6d4', category: 'study', Icon: BookOpen },
  { id: 'graduation-cap', label: 'Course', color: '#4f46e5', category: 'study', Icon: GraduationCap },
  { id: 'brain', label: 'Deep Think', color: '#a855f7', category: 'study', Icon: Brain },
  { id: 'pen-tool', label: 'Write', color: '#ec4899', category: 'study', Icon: PenTool },
  { id: 'file-text', label: 'Notes', color: '#0284c7', category: 'study', Icon: FileText },
  { id: 'languages', label: 'Language', color: '#14b8a6', category: 'study', Icon: Languages },
  { id: 'compass', label: 'Explore', color: '#0d9488', category: 'study', Icon: Compass },
  { id: 'layers', label: 'Plan', color: '#6366f1', category: 'study', Icon: Layers },

  // Life & Daily
  { id: 'coffee', label: 'Coffee', color: '#b45309', category: 'life', Icon: Coffee },
  { id: 'utensils', label: 'Meal', color: '#ea580c', category: 'life', Icon: Utensils },
  { id: 'shopping-bag', label: 'Errands', color: '#db2777', category: 'life', Icon: ShoppingBag },
  { id: 'home', label: 'Home', color: '#16a34a', category: 'life', Icon: Home },
  { id: 'car', label: 'Drive', color: '#2563eb', category: 'life', Icon: Car },
  { id: 'plane', label: 'Travel', color: '#0891b2', category: 'life', Icon: Plane },
  { id: 'wallet', label: 'Finance', color: '#10b981', category: 'life', Icon: Wallet },
  { id: 'gift', label: 'Gift', color: '#e11d48', category: 'life', Icon: Gift },
  { id: 'sun', label: 'Morning', color: '#f59e0b', category: 'life', Icon: Sun },
  { id: 'moon', label: 'Night', color: '#818cf8', category: 'life', Icon: Moon },

  // Health & Wellness
  { id: 'dumbbell', label: 'Workout', color: '#22c55e', category: 'health', Icon: Dumbbell },
  { id: 'heart', label: 'Health', color: '#f43f5e', category: 'health', Icon: Heart },
  { id: 'bike', label: 'Cycling', color: '#10b981', category: 'health', Icon: Bike },
  { id: 'droplets', label: 'Hydrate', color: '#38bdf8', category: 'health', Icon: Droplets },
  { id: 'leaf', label: 'Mindful', color: '#4ade80', category: 'health', Icon: Leaf },
  { id: 'smile', label: 'Self Care', color: '#facc15', category: 'health', Icon: Smile },

  // Social & Creative
  { id: 'mail', label: 'Email', color: '#3b82f6', category: 'creative', Icon: Mail },
  { id: 'phone', label: 'Call', color: '#22c55e', category: 'creative', Icon: Phone },
  { id: 'message-circle', label: 'Chat', color: '#0ea5e9', category: 'creative', Icon: MessageCircle },
  { id: 'users', label: 'Meeting', color: '#8b5cf6', category: 'creative', Icon: Users },
  { id: 'music', label: 'Music', color: '#a855f7', category: 'creative', Icon: Music },
  { id: 'palette', label: 'Design', color: '#ec4899', category: 'creative', Icon: Palette },
  { id: 'camera', label: 'Photo', color: '#f97316', category: 'creative', Icon: Camera },
  { id: 'film', label: 'Video', color: '#e11d48', category: 'creative', Icon: Film },
  { id: 'gamepad', label: 'Gaming', color: '#7c3aed', category: 'creative', Icon: Gamepad2 },
  { id: 'star', label: 'Favorite', color: '#eab308', category: 'creative', Icon: Star },
];

export type TaskIconId = (typeof TASK_ICON_OPTIONS)[number]['id'];

export const TASK_ICON_MAP: Record<string, TaskIconOption> = Object.fromEntries(
  TASK_ICON_OPTIONS.map((option) => [option.id, option]),
);

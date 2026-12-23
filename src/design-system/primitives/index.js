/**
 * My Design System V1.0 - Primitives Barrel & Inclusion Catalog
 *
 * Re-exports installed Shadcn UI (20), Magic UI (8), and Iconify primitives
 * as a clean single entry point for cross-project reuse.
 */

export { Button, buttonVariants } from '@/components/ui/button';
export {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
export { Input } from '@/components/ui/input';
export { Checkbox } from '@/components/ui/checkbox';
export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
export { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';
export { Switch } from '@/components/ui/switch';
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
export { Toaster } from '@/components/ui/sonner';
export { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
export { Progress } from '@/components/ui/progress';
export { Skeleton } from '@/components/ui/skeleton';
export { Slider } from '@/components/ui/slider';
export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
export { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
export { Calendar } from '@/components/ui/calendar';

export { NumberTicker } from '@/components/ui/number-ticker';
export { BlurFade } from '@/components/ui/blur-fade';
export { AnimatedList } from '@/components/ui/animated-list';
export { AnimatedCircularProgressBar } from '@/components/ui/animated-circular-progress-bar';
export { MagicCard } from '@/components/ui/magic-card';
export { BorderBeam } from '@/components/ui/border-beam';
export { AnimatedThemeToggler } from '@/components/ui/animated-theme-toggler';
export { RippleButton } from '@/components/ui/ripple-button';
export { default as ShapeGrid } from '@/components/ui/shape-grid';
export { default as Grainient } from '@/components/ui/grainient';
export { default as TiltedCard, TiltedCardLayer } from '@/components/TiltedCard';
export { default as JellyRadio } from '@/components/JellyRadio';
export { default as Dock } from '@/components/Dock';
export { default as BounceCards } from '@/components/BounceCards';
export { default as MorphIcon } from '@/components/MorphIcon';
export { default as KubaiIcon } from '@/components/KubaiIcon';

export { Icon as IconifyIcon } from '@iconify/react';

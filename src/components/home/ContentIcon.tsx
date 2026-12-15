import { BadgeCheck, CalendarClock, Camera, Clock3, Gift, HandCoins, Heart, Leaf, MapPin, MessageCircle, Package, PhoneCall, RotateCcw, ShieldCheck, ShoppingBag, Star, Truck, Zap } from "lucide-react";
import type { IconName } from "@/lib/content/fields";

const ICONS: Record<IconName, typeof Truck> = { truck: Truck, badge: BadgeCheck, return: RotateCcw, zap: Zap, bag: ShoppingBag, phone: PhoneCall, hand: HandCoins, gift: Gift, shield: ShieldCheck, clock: Clock3, heart: Heart, star: Star, leaf: Leaf, box: Package, chat: MessageCircle, pin: MapPin, camera: Camera, calendar: CalendarClock };

/** An icon the owner picked by name. */
export function ContentIcon({ name, ...props }: { name: string; className?: string; strokeWidth?: number }) {
  const Icon = ICONS[name as IconName] ?? Star;
  return <Icon aria-hidden {...props} />;
}

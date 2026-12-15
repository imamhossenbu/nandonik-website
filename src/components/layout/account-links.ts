import { Heart, LayoutDashboard, Package, PackageSearch, UserRound } from "lucide-react";

/** Pages that need an account. */
export const MEMBER_LINKS = [
  { href: "/dashboard", label: "আমার ড্যাশবোর্ড", icon: LayoutDashboard },
  { href: "/dashboard/orders", label: "আমার অর্ডার", icon: Package },
  { href: "/dashboard/track", label: "অর্ডার ট্র্যাক", icon: PackageSearch },
  { href: "/dashboard/wishlist", label: "উইশলিস্ট", icon: Heart },
  { href: "/dashboard/profile", label: "প্রোফাইল", icon: UserRound },
];

/** The same needs, for a visitor without an account. */
export const GUEST_LINKS = [
  { href: "/orders", label: "আমার অর্ডার", icon: Package },
  { href: "/order/track", label: "অর্ডার ট্র্যাক", icon: PackageSearch },
  { href: "/wishlist", label: "উইশলিস্ট", icon: Heart },
];

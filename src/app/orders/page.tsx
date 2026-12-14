import { permanentRedirect } from "next/navigation";

export default function MyOrdersPage() {
  permanentRedirect("/dashboard/orders");
}

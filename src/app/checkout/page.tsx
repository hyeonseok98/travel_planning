import { PageContainer, ServiceHeader } from "@/components/layouts";
import { CheckoutPanel } from "@/features/checkout/checkout-panel";

export default function CheckoutPage() {
  return <main className="min-h-dvh bg-page-background"><ServiceHeader /><PageContainer className="py-space-12 sm:py-space-16"><CheckoutPanel /></PageContainer></main>;
}
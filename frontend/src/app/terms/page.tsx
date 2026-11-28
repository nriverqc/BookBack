import type { Metadata } from "next";
import Link from "next/link";
import { BookBackLogo } from "@/components/brand/BookBackLogo";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "BookBack Terms & Conditions: independent Multi-OTA hotel comparator, non-withdrawable Travel Credits, and Gift Card redemption rules.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      <header className="bg-[#0F172A] text-white border-b border-[#1E293B]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <BookBackLogo variant="inverse" size="sm" />
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-[#F59E0B] text-[#0F172A] hover:bg-[#D97706]"
          >
            Back to BookBack
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-display font-bold text-3xl text-[#0F172A]">
          Terms & Conditions — BookBack
        </h1>
        <p className="text-xs text-[#475569]">Version v1.0 • November 27, 2026</p>

        <section className="space-y-3 text-sm text-[#475569] leading-relaxed">
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            1. Independent Affiliate Comparator Nature
          </h2>
          <p>
            BookBack operates exclusively as a travel price comparator and
            loyalty program. All hotel bookings, payments, cancellations, and
            lodging policies are executed directly by external Online Travel
            Agencies (Klook, Agoda, Booking.com, Trip.com, Expedia).
          </p>

          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            2. Non-Withdrawable Travel Credits (65/35 Model)
          </h2>
          <p>
            BookBack shares 35% of the verified net affiliate commission in USD
            as promotional Travel Credits. Travel Credits are not cash, cannot
            be withdrawn to bank accounts or wallets, and are redeemable
            exclusively for digital Gift Cards starting at $10.00 USD after
            completed check-in, check-out, and partner settlement.
          </p>

          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            3. Large Group Bookings
          </h2>
          <p>
            For parties exceeding 10 guests, BookBack recommends multiple rooms.
            Exact room inventory, bed configurations, and group rates are
            confirmed directly on the external OTA booking site.
          </p>
        </section>
      </main>
    </div>
  );
}

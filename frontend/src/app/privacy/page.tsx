import type { Metadata } from "next";
import Link from "next/link";
import { BookBackLogo } from "@/components/brand/BookBackLogo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "BookBack Privacy Policy: basic Google OAuth scopes (openid, email, profile), Clickwrap audit, and Gift Card reward fulfillment.",
};

export default function PrivacyPolicyPage() {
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
          Privacy Policy — BookBack
        </h1>
        <p className="text-xs text-[#475569]">Last updated: November 27, 2026</p>

        <section className="space-y-3 text-sm text-[#475569] leading-relaxed">
          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            1. Information We Collect via Google OAuth
          </h2>
          <p>
            BookBack uses Supabase Auth with Google OAuth requesting only basic
            non-sensitive scopes (<code>openid</code>, <code>email</code>,{" "}
            <code>profile</code>). We store your full name, email address,
            preferred language/currency, and audited Clickwrap acceptance
            timestamp solely to operate your Travel Credits Wallet and deliver
            redeemed Gift Cards.
          </p>

          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            2. Affiliate Click Tracking & Gift Card Delivery
          </h2>
          <p>
            When you choose an OTA (such as Klook, Agoda, Booking.com, Trip.com,
            or Expedia), BookBack generates a pseudonymous tracking reference (
            <code>sub_id</code>) to reconcile eligible partner commissions. When
            you redeem a Gift Card, your email and locale are sent to Bitrefill
            Personal API v2 strictly to issue and deliver your digital Gift Card.
          </p>

          <h2 className="font-display font-bold text-lg text-[#0F172A]">
            3. Optional Promotional Communications
          </h2>
          <p>
            Promotional travel credit reminders are sent only if you explicitly
            opt in (<code>marketing_opt_in</code>), and can be revoked at any
            time from your Profile menu.
          </p>
        </section>
      </main>
    </div>
  );
}

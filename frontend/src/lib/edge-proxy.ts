import { DEFAULT_EXCHANGE_RATES } from "@/lib/finance";

export function getConfiguredBackendUrl(): string | null {
  const raw =
    process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed || trimmed.includes("localhost") || trimmed.includes("127.0.0.1")) {
    return null;
  }
  return trimmed;
}

export async function proxyToRender(
  path: string,
  init: RequestInit & { timeoutMs?: number } = {}
): Promise<Response | null> {
  const baseUrl = getConfiguredBackendUrl();
  if (!baseUrl) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), init.timeoutMs ?? 8000);
  try {
    const resp = await fetch(`${baseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
    });
    return resp;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export const FALLBACK_HOTELS = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    name: "The Manhattan Horizon Suites",
    city: "New York",
    country_code: "US",
    stars: 5,
    rating: 9.1,
    base_nightly_usd: 245,
    image_url:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80",
    is_featured: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    name: "Shinjuku Skyline Sanctuary",
    city: "Tokyo",
    country_code: "JP",
    stars: 5,
    rating: 9.3,
    base_nightly_usd: 210,
    image_url:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80",
    is_featured: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    name: "Bund Riverfront Grand Hotel",
    city: "Shanghai",
    country_code: "CN",
    stars: 5,
    rating: 9.0,
    base_nightly_usd: 165,
    image_url:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80",
    is_featured: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    name: "Kensington Heritage Residence",
    city: "London",
    country_code: "GB",
    stars: 4,
    rating: 8.9,
    base_nightly_usd: 230,
    image_url:
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80",
    is_featured: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    name: "Copacabana Atlantic Palace",
    city: "Rio de Janeiro",
    country_code: "BR",
    stars: 5,
    rating: 8.8,
    base_nightly_usd: 155,
    image_url:
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80",
    is_featured: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    name: "Casa Muralla Boutique Cartagena",
    city: "Cartagena",
    country_code: "CO",
    stars: 5,
    rating: 9.2,
    base_nightly_usd: 140,
    image_url:
      "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=900&q=80",
    is_featured: true,
  },
];

export const FALLBACK_OTAS = [
  {
    id: 1,
    code: "klook",
    name: "Klook",
    deeplink_template:
      "https://tp.media/r?campaign_id=137&marker=740868&p=4110&sub_id=BookBack&trs=540934&u=https%3A%2F%2Fklook.com",
    base_commission_rate: 0.05,
    is_active: true,
  },
  {
    id: 2,
    code: "booking",
    name: "Booking.com",
    deeplink_template:
      "https://www.booking.com/searchresults.html?ss={city}&checkin={check_in}&checkout={check_out}&group_adults={adults}&group_children={children}&no_rooms={rooms}",
    base_commission_rate: 0.045,
    is_active: true,
  },
  {
    id: 3,
    code: "agoda",
    name: "Agoda",
    deeplink_template:
      "https://www.agoda.com/search?city={city}&checkIn={check_in}&checkOut={check_out}&adults={adults}&children={children}&rooms={rooms}",
    base_commission_rate: 0.055,
    is_active: true,
  },
  {
    id: 4,
    code: "trip",
    name: "Trip.com",
    deeplink_template:
      "https://www.trip.com/hotels/list?cityName={city}&checkIn={check_in}&checkOut={check_out}&adult={adults}&children={children}&room={rooms}",
    base_commission_rate: 0.06,
    is_active: true,
  },
];

export const FALLBACK_GIFTCARDS = [
  {
    id: "airbnb-us",
    brand_name: "Airbnb",
    category_group: "hotels_travel",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 25, 50, 100],
    instructions_i18n: {
      en: "Redeem at airbnb.com/gift before your next checkout.",
      es: "Canjea el código en airbnb.com/gift antes de pagar tu próxima reserva.",
    },
  },
  {
    id: "hotels-com-us",
    brand_name: "Hotels.com",
    category_group: "hotels_travel",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 25, 50, 100],
    instructions_i18n: {
      en: "Apply your gift card code at Hotels.com payment step.",
      es: "Ingresa el código en el paso de pago dentro de Hotels.com.",
    },
  },
  {
    id: "klook-global",
    brand_name: "Klook Travel",
    category_group: "hotels_travel",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 20, 50, 100],
    instructions_i18n: {
      en: "Redeem in your Klook account under Promo Codes & Gift Cards.",
      es: "Aplica el código en tu cuenta Klook en la sección Gift Cards.",
    },
  },
  {
    id: "uber-us",
    brand_name: "Uber & Uber Eats",
    category_group: "mobility",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 15, 25, 50],
    instructions_i18n: {
      en: "Add code in Uber Wallet -> Add Payment Method -> Gift Card.",
      es: "Agrega el código en Uber Wallet -> Agregar tarjeta de regalo.",
    },
  },
  {
    id: "amazon-us",
    brand_name: "Amazon US",
    category_group: "shopping",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 25, 50, 100],
    instructions_i18n: {
      en: "Add to your Amazon.com Gift Card balance.",
      es: "Agrega el código a tu saldo de Amazon.com.",
    },
  },
  {
    id: "spotify-global",
    brand_name: "Spotify Premium",
    category_group: "entertainment",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 30, 60],
    instructions_i18n: {
      en: "Redeem at spotify.com/redeem.",
      es: "Canjea tu suscripción en spotify.com/redeem.",
    },
  },
  {
    id: "visa-virtual-usd",
    brand_name: "Visa Virtual Prepaid",
    category_group: "prepaid",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 25, 50, 100],
    instructions_i18n: {
      en: "Activate your virtual prepaid card via the secure redemption link.",
      es: "Activa tu tarjeta virtual prepago desde el enlace seguro de entrega.",
    },
  },
];

export async function fetchEdgeFrankfurterRates() {
  const rates = { ...DEFAULT_EXCHANGE_RATES };
  try {
    const resp = await fetch(
      "https://api.frankfurter.app/latest?from=USD&to=CNY,JPY,GBP,BRL",
      { cache: "no-store" }
    );
    if (resp.ok) {
      const data = await resp.json();
      for (const [code, val] of Object.entries(data?.rates ?? {})) {
        if (typeof val === "number" && rates[code]) {
          rates[code] = { ...rates[code], rate_from_usd: val };
        }
      }
    }
  } catch {
    // Graceful fallback to DEFAULT_EXCHANGE_RATES
  }
  return rates;
}

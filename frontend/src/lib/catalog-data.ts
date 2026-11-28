export interface SeedHotel {
  id: string;
  name: string;
  city: string;
  country_code: string;
  stars: number;
  rating: number;
  base_nightly_usd: number;
  image_url: string;
  is_featured: boolean;
}

export interface SeedOta {
  id: number;
  code: string;
  name: string;
  deeplink_template: string;
  base_commission_rate: number;
  is_active: boolean;
}

export interface SeedGiftcard {
  id: string;
  brand_name: string;
  category_group:
    | "hotels_travel"
    | "mobility"
    | "shopping"
    | "entertainment"
    | "prepaid";
  country_code: string;
  currency: string;
  available_denominations: number[];
  wholesale_discount_pct?: number;
  instructions_i18n: Record<string, string>;
}

export const INITIAL_HOTELS: SeedHotel[] = [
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
  {
    id: "11111111-1111-4111-8111-111111111103",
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
    id: "11111111-1111-4111-8111-111111111104",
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
    id: "11111111-1111-4111-8111-111111111105",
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
    id: "11111111-1111-4111-8111-111111111106",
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
    id: "11111111-1111-4111-8111-111111111107",
    name: "Brickell Bay Executive Hotel",
    city: "Miami",
    country_code: "US",
    stars: 4,
    rating: 8.7,
    base_nightly_usd: 185,
    image_url:
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80",
    is_featured: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    name: "Parque 93 Business & Travel Suites",
    city: "Bogotá",
    country_code: "CO",
    stars: 4,
    rating: 8.6,
    base_nightly_usd: 95,
    image_url:
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=900&q=80",
    is_featured: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111109",
    name: "Gion Zen Garden Ryokan & Hotel",
    city: "Kyoto",
    country_code: "JP",
    stars: 5,
    rating: 9.4,
    base_nightly_usd: 225,
    image_url:
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=80",
    is_featured: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111110",
    name: "Mayfair Sovereign Townhouse",
    city: "London",
    country_code: "GB",
    stars: 5,
    rating: 9.0,
    base_nightly_usd: 260,
    image_url:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80",
    is_featured: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Jardins Paulista Executive Towers",
    city: "São Paulo",
    country_code: "BR",
    stars: 4,
    rating: 8.7,
    base_nightly_usd: 132,
    image_url:
      "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80",
    is_featured: false,
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    name: "Pudong Lujiazui Horizon Hotel",
    city: "Shanghai",
    country_code: "CN",
    stars: 5,
    rating: 8.9,
    base_nightly_usd: 178,
    image_url:
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80",
    is_featured: false,
  },
];

export const INITIAL_OTAS: SeedOta[] = [
  {
    id: 1,
    code: "klook",
    name: "Klook",
    deeplink_template: "https://klook.tpo.mx/PJ3EEgBs",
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
  {
    id: 5,
    code: "expedia",
    name: "Expedia",
    deeplink_template:
      "https://www.expedia.com/Hotel-Search?destination={city}&startDate={check_in}&endDate={check_out}&adults={adults}&rooms={rooms}",
    base_commission_rate: 0.048,
    is_active: true,
  },
];

export const INITIAL_GIFTCARDS: SeedGiftcard[] = [
  {
    id: "airbnb-us",
    brand_name: "Airbnb",
    category_group: "hotels_travel",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 25, 50, 100],
    wholesale_discount_pct: 3.5,
    instructions_i18n: {
      en: "Redeem at airbnb.com/gift before your next checkout.",
      es: "Canjea el código en airbnb.com/gift antes de pagar tu próxima reserva.",
      pt: "Resgate em airbnb.com/gift antes de finalizar sua reserva.",
      zh: "请在结账前于 airbnb.com/gift 兑换此礼品卡。",
      ja: "お支払い前に airbnb.com/gift でコードを入力してください。",
    },
  },
  {
    id: "hotels-com-us",
    brand_name: "Hotels.com",
    category_group: "hotels_travel",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 25, 50, 100],
    wholesale_discount_pct: 4.2,
    instructions_i18n: {
      en: "Apply your gift card code at Hotels.com payment step.",
      es: "Ingresa el código en el paso de pago dentro de Hotels.com.",
      pt: "Insira o código na etapa de pagamento do Hotels.com.",
      zh: "在 Hotels.com 付款页面输入礼品卡代码。",
      ja: "Hotels.com のお支払い画面でコードを入力してください。",
    },
  },
  {
    id: "klook-global",
    brand_name: "Klook Travel",
    category_group: "hotels_travel",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 20, 50, 100],
    wholesale_discount_pct: 4.0,
    instructions_i18n: {
      en: "Redeem in your Klook account under Promo Codes & Gift Cards.",
      es: "Aplica el código en tu cuenta Klook en la sección Gift Cards.",
      pt: "Aplique o código na sua conta Klook em Gift Cards.",
      zh: "在 Klook 账户优惠码/礼品卡页面兑换。",
      ja: "Klook アカウントのギフトカード欄で適用してください。",
    },
  },
  {
    id: "airbnb-co",
    brand_name: "Airbnb LATAM / CO",
    category_group: "hotels_travel",
    country_code: "CO",
    currency: "USD",
    available_denominations: [10, 25, 50],
    wholesale_discount_pct: 3.2,
    instructions_i18n: {
      en: "Valid on eligible stays worldwide.",
      es: "Válida para estadías elegibles en Colombia y el mundo.",
      pt: "Válido para estadias elegíveis.",
      zh: "适用于全球符合条件的住宿。",
      ja: "対象の宿泊予約にご利用いただけます。",
    },
  },
  {
    id: "uber-us",
    brand_name: "Uber & Uber Eats",
    category_group: "mobility",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 15, 25, 50],
    wholesale_discount_pct: 2.5,
    instructions_i18n: {
      en: "Add code in Uber Wallet -> Add Payment Method -> Gift Card.",
      es: "Agrega el código en Uber Wallet -> Agregar tarjeta de regalo.",
      pt: "Adicione o código em Carteira Uber -> Gift Card.",
      zh: "在 Uber 钱包中添加礼品卡代码。",
      ja: "Uber ウォレットのギフトカードから追加してください。",
    },
  },
  {
    id: "uber-br",
    brand_name: "Uber Brasil",
    category_group: "mobility",
    country_code: "BR",
    currency: "USD",
    available_denominations: [10, 20, 40],
    wholesale_discount_pct: 2.5,
    instructions_i18n: {
      en: "Redeem in Uber Brazil app wallet.",
      es: "Canjea en la billetera de Uber Brasil.",
      pt: "Resgate diretamente na carteira do app Uber Brasil.",
      zh: "在 Uber 巴西应用中兑换。",
      ja: "Uber ブラジルアプリで引き換えてください。",
    },
  },
  {
    id: "amazon-us",
    brand_name: "Amazon US",
    category_group: "shopping",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 25, 50, 100],
    wholesale_discount_pct: 2.0,
    instructions_i18n: {
      en: "Add to your Amazon.com Gift Card balance.",
      es: "Agrega el código a tu saldo de Amazon.com.",
      pt: "Adicione ao saldo da sua conta Amazon.com.",
      zh: "充值到您的 Amazon.com 礼品卡余额。",
      ja: "Amazon.com ギフトカード残高に追加します。",
    },
  },
  {
    id: "amazon-jp",
    brand_name: "Amazon.co.jp",
    category_group: "shopping",
    country_code: "JP",
    currency: "USD",
    available_denominations: [10, 25, 50, 100],
    wholesale_discount_pct: 2.0,
    instructions_i18n: {
      en: "Redeem at amazon.co.jp/gc/redeem.",
      es: "Canjea en amazon.co.jp/gc/redeem.",
      pt: "Resgate em amazon.co.jp/gc/redeem.",
      zh: "在 amazon.co.jp/gc/redeem 兑换。",
      ja: "amazon.co.jp/gc/redeem で登録してください。",
    },
  },
  {
    id: "spotify-global",
    brand_name: "Spotify Premium",
    category_group: "entertainment",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 30, 60],
    wholesale_discount_pct: 3.0,
    instructions_i18n: {
      en: "Redeem at spotify.com/redeem.",
      es: "Canjea tu suscripción en spotify.com/redeem.",
      pt: "Resgate em spotify.com/redeem.",
      zh: "在 spotify.com/redeem 兑换。",
      ja: "spotify.com/redeem で引き換えてください。",
    },
  },
  {
    id: "netflix-global",
    brand_name: "Netflix Digital",
    category_group: "entertainment",
    country_code: "US",
    currency: "USD",
    available_denominations: [15, 30, 50],
    wholesale_discount_pct: 2.2,
    instructions_i18n: {
      en: "Redeem at netflix.com/redeem.",
      es: "Canjea tu código en netflix.com/redeem.",
      pt: "Resgate em netflix.com/redeem.",
      zh: "在 netflix.com/redeem 兑换。",
      ja: "netflix.com/redeem で引き換えてください。",
    },
  },
  {
    id: "visa-virtual-usd",
    brand_name: "Visa Virtual Prepaid",
    category_group: "prepaid",
    country_code: "US",
    currency: "USD",
    available_denominations: [10, 25, 50, 100],
    wholesale_discount_pct: 1.8,
    instructions_i18n: {
      en: "Activate your virtual prepaid card via the secure redemption link.",
      es: "Activa tu tarjeta virtual prepago desde el enlace seguro de entrega.",
      pt: "Ative seu cartão virtual pré-pago pelo link seguro.",
      zh: "通过安全兑换链接激活您的虚拟预付卡。",
      ja: "安全な引き換えリンクからバーチャルカードを有効化してください。",
    },
  },
];

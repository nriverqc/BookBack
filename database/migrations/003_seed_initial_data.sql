-- BookBack v7.0 — Official Initial Seed Data (Zero Hotellook, Real Klook, 6 Markets, Categories)

INSERT INTO system_settings (key, value, description) VALUES
('brand_name', '"BookBack"', 'Nombre oficial escalable de la plataforma'),
('profit_split', '{"user_pct": 0.35, "cloud_fund_pct": 0.20, "founder_net_pct": 0.45}', 'Reparto sobre ganancia real USD'),
('min_redeem_usd', '10.00', 'Mínimo disponible para canjear Gift Cards'),
('group_warning_guests', '10', 'Umbral de huéspedes para sugerir múltiples habitaciones')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW();

-- Official Travelpayouts OTA Providers (Hotellook completely excluded — closed Oct 2025)
INSERT INTO ota_providers (
    code, name, tp_campaign_id, tp_marker_id, tp_program_id, tp_trs_id,
    deeplink_template, base_commission_rate, is_active
) VALUES
(
    'klook',
    'Klook',
    '137',
    '740868',
    '4110',
    '540934',
    'https://tp.media/r?campaign_id=137&marker=740868&p=4110&sub_id=BookBack&trs=540934&u=https%3A%2F%2Fklook.com',
    0.0500,
    TRUE
),
(
    'booking',
    'Booking.com',
    '100',
    '740868',
    'pending_approval',
    '540934',
    'https://www.booking.com/searchresults.html?ss={city}&checkin={check_in}&checkout={check_out}&group_adults={adults}&group_children={children}&no_rooms={rooms}',
    0.0450,
    TRUE
),
(
    'agoda',
    'Agoda',
    '104',
    '740868',
    'pending_approval',
    '540934',
    'https://www.agoda.com/search?city={city}&checkIn={check_in}&checkOut={check_out}&adults={adults}&children={children}&rooms={rooms}',
    0.0550,
    TRUE
),
(
    'trip',
    'Trip.com',
    '121',
    '740868',
    'pending_approval',
    '540934',
    'https://www.trip.com/hotels/list?cityName={city}&checkIn={check_in}&checkOut={check_out}&adult={adults}&children={children}&room={rooms}',
    0.0600,
    TRUE
),
(
    'expedia',
    'Expedia',
    '110',
    '740868',
    'pending_approval',
    '540934',
    'https://www.expedia.com/Hotel-Search?destination={city}&startDate={check_in}&endDate={check_out}&adults={adults}&rooms={rooms}',
    0.0480,
    TRUE
)
ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    tp_campaign_id = EXCLUDED.tp_campaign_id,
    tp_marker_id = EXCLUDED.tp_marker_id,
    tp_program_id = EXCLUDED.tp_program_id,
    tp_trs_id = EXCLUDED.tp_trs_id,
    deeplink_template = EXCLUDED.deeplink_template,
    base_commission_rate = EXCLUDED.base_commission_rate,
    is_active = EXCLUDED.is_active;

-- Initial Exchange Rates (updated automatically every 12h via api.frankfurter.app)
INSERT INTO exchange_rates (currency_code, rate_from_usd, symbol) VALUES
('USD', 1.000000, '$'),
('CNY', 7.240000, '¥'),
('JPY', 153.500000, '¥'),
('GBP', 0.790000, '£'),
('BRL', 5.750000, 'R$'),
('COP', 4350.000000, '$')
ON CONFLICT (currency_code) DO UPDATE SET
    rate_from_usd = EXCLUDED.rate_from_usd,
    symbol = EXCLUDED.symbol;

-- Curated Global Hotels Directory for Home Proactive Showcase (Top 5 Markets + Colombia/LATAM)
INSERT INTO hotels_directory (
    external_osm_id, name, city, country_code, stars, rating, base_nightly_usd, image_url, is_featured
) VALUES
(
    'osm-us-nyc-001',
    'The Manhattan Horizon Suites',
    'New York',
    'US',
    5,
    9.1,
    245.00,
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
    TRUE
),
(
    'osm-us-mia-002',
    'Brickell Bay Executive Hotel',
    'Miami',
    'US',
    4,
    8.7,
    185.00,
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80',
    TRUE
),
(
    'osm-jp-tyo-001',
    'Shinjuku Skyline Sanctuary',
    'Tokyo',
    'JP',
    5,
    9.3,
    210.00,
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80',
    TRUE
),
(
    'osm-cn-sha-001',
    'Bund Riverfront Grand Hotel',
    'Shanghai',
    'CN',
    5,
    9.0,
    165.00,
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80',
    TRUE
),
(
    'osm-gb-lon-001',
    'Kensington Heritage Residence',
    'London',
    'GB',
    4,
    8.9,
    230.00,
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80',
    TRUE
),
(
    'osm-br-rio-001',
    'Copacabana Atlantic Palace',
    'Rio de Janeiro',
    'BR',
    5,
    8.8,
    155.00,
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
    TRUE
),
(
    'osm-co-ctg-001',
    'Casa Muralla Boutique Cartagena',
    'Cartagena',
    'CO',
    5,
    9.2,
    140.00,
    'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=900&q=80',
    TRUE
),
(
    'osm-co-bog-002',
    'Parque 93商务 & Travel Suites',
    'Bogotá',
    'CO',
    4,
    8.6,
    95.00,
    'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=900&q=80',
    TRUE
)
ON CONFLICT (external_osm_id) DO UPDATE SET
    name = EXCLUDED.name,
    city = EXCLUDED.city,
    country_code = EXCLUDED.country_code,
    stars = EXCLUDED.stars,
    rating = EXCLUDED.rating,
    base_nightly_usd = EXCLUDED.base_nightly_usd,
    image_url = EXCLUDED.image_url,
    is_featured = EXCLUDED.is_featured;

-- Bitrefill Gift Card Catalog (Ordered with 'hotels_travel' FIRST, then mobility, shopping, entertainment, prepaid)
INSERT INTO giftcard_catalog (
    id, brand_name, category_group, country_code, currency,
    available_denominations, wholesale_discount_pct, instructions_i18n, image_url, is_active
) VALUES
-- 1. Hoteles y Viajes (FIRST)
(
    'airbnb-us',
    'Airbnb',
    'hotels_travel',
    'US',
    'USD',
    '[10, 25, 50, 100]'::jsonb,
    3.50,
    '{"en":"Redeem at airbnb.com/gift before your next checkout.","es":"Canjea el código en airbnb.com/gift antes de pagar tu próxima reserva.","pt":"Resgate em airbnb.com/gift antes de finalizar sua reserva.","zh":"请在结账前于 airbnb.com/gift 兑换此礼品卡。","ja":"お支払い前に airbnb.com/gift でコードを入力してください。"}'::jsonb,
    NULL,
    TRUE
),
(
    'hotels-com-us',
    'Hotels.com',
    'hotels_travel',
    'US',
    'USD',
    '[10, 25, 50, 100]'::jsonb,
    4.20,
    '{"en":"Apply your gift card code at Hotels.com payment step.","es":"Ingresa el código en el paso de pago dentro de Hotels.com.","pt":"Insira o código na etapa de pagamento do Hotels.com.","zh":"在 Hotels.com 付款页面输入礼品卡代码。","ja":"Hotels.com のお支払い画面でコードを入力してください。"}'::jsonb,
    NULL,
    TRUE
),
(
    'klook-global',
    'Klook Travel',
    'hotels_travel',
    'US',
    'USD',
    '[10, 20, 50, 100]'::jsonb,
    4.00,
    '{"en":"Redeem in your Klook account under Promo Codes & Gift Cards.","es":"Aplica el código en tu cuenta Klook en la sección Gift Cards.","pt":"Aplique o código na sua conta Klook em Gift Cards.","zh":"在 Klook 账户优惠码/礼品卡页面兑换。","ja":"Klook アカウントのギフトカード欄で適用してください。"}'::jsonb,
    NULL,
    TRUE
),
(
    'airbnb-co',
    'Airbnb LATAM / CO',
    'hotels_travel',
    'CO',
    'USD',
    '[10, 25, 50]'::jsonb,
    3.20,
    '{"en":"Valid on eligible stays worldwide.","es":"Válida para estadías elegibles en Colombia y el mundo.","pt":"Válido para estadias elegíveis.","zh":"适用于全球符合条件的住宿。","ja":"対象の宿泊予約にご利用いただけます。"}'::jsonb,
    NULL,
    TRUE
),
-- 2. Movilidad
(
    'uber-us',
    'Uber & Uber Eats',
    'mobility',
    'US',
    'USD',
    '[10, 15, 25, 50]'::jsonb,
    2.50,
    '{"en":"Add code in Uber Wallet -> Add Payment Method -> Gift Card.","es":"Agrega el código en Uber Wallet -> Agregar tarjeta de regalo.","pt":"Adicione o código em Carteira Uber -> Gift Card.","zh":"在 Uber 钱包中添加礼品卡代码。","ja":"Uber ウォレットのギフトカードから追加してください。"}'::jsonb,
    NULL,
    TRUE
),
(
    'uber-br',
    'Uber Brasil',
    'mobility',
    'BR',
    'USD',
    '[10, 20, 40]'::jsonb,
    2.50,
    '{"en":"Redeem in Uber Brazil app wallet.","es":"Canjea en la billetera de Uber Brasil.","pt":"Resgate diretamente na carteira do app Uber Brasil.","zh":"在 Uber 巴西应用中兑换。","ja":"Uber ブラジルアプリで引き換えてください。"}'::jsonb,
    NULL,
    TRUE
),
-- 3. Compras
(
    'amazon-jp',
    'Amazon.co.jp',
    'shopping',
    'JP',
    'USD',
    '[10, 25, 50, 100]'::jsonb,
    2.00,
    '{"en":"Redeem at amazon.co.jp/gc/redeem.","es":"Canjea en amazon.co.jp/gc/redeem.","pt":"Resgate em amazon.co.jp/gc/redeem.","zh":"在 amazon.co.jp/gc/redeem 兑换。","ja":"amazon.co.jp/gc/redeem で登録してください。"}'::jsonb,
    NULL,
    TRUE
),
(
    'amazon-us',
    'Amazon US',
    'shopping',
    'US',
    'USD',
    '[10, 25, 50, 100]'::jsonb,
    2.00,
    '{"en":"Add to your Amazon.com Gift Card balance.","es":"Agrega el código a tu saldo de Amazon.com.","pt":"Adicione ao saldo da sua conta Amazon.com.","zh":"充值到您的 Amazon.com 礼品卡余额。","ja":"Amazon.com ギフトカード残高に追加します。"}'::jsonb,
    NULL,
    TRUE
),
-- 4. Entretenimiento
(
    'spotify-global',
    'Spotify Premium',
    'entertainment',
    'US',
    'USD',
    '[10, 30, 60]'::jsonb,
    3.00,
    '{"en":"Redeem at spotify.com/redeem.","es":"Canjea tu suscripción en spotify.com/redeem.","pt":"Resgate em spotify.com/redeem.","zh":"在 spotify.com/redeem 兑换。","ja":"spotify.com/redeem で引き換えてください。"}'::jsonb,
    NULL,
    TRUE
),
-- 5. Tarjetas Prepago
(
    'visa-virtual-usd',
    'Visa Virtual Prepaid',
    'prepaid',
    'US',
    'USD',
    '[10, 25, 50, 100]'::jsonb,
    1.80,
    '{"en":"Activate your virtual prepaid card via the secure redemption link.","es":"Activa tu tarjeta virtual prepago desde el enlace seguro de entrega.","pt":"Ative seu cartão virtual pré-pago pelo link seguro.","zh":"通过安全兑换链接激活您的虚拟预付卡。","ja":"安全な引き換えリンクからバーチャルカードを有効化してください。"}'::jsonb,
    NULL,
    TRUE
)
ON CONFLICT (id) DO UPDATE SET
    brand_name = EXCLUDED.brand_name,
    category_group = EXCLUDED.category_group,
    country_code = EXCLUDED.country_code,
    available_denominations = EXCLUDED.available_denominations,
    wholesale_discount_pct = EXCLUDED.wholesale_discount_pct,
    instructions_i18n = EXCLUDED.instructions_i18n,
    is_active = EXCLUDED.is_active,
    updated_at = NOW();

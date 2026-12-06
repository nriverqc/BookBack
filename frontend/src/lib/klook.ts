export const OFFICIAL_KLOOK_SHORT_URL = "https://klook.tpo.mx/PJ3EEgBs";

export interface KlookDeeplinkParams {
  city: string;
  hotelName: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
  clickId?: string;
}

/**
 * Direct hotel deep-link via Travelpayouts Klook Program (campaign_id=137, marker=740868, p=4110, trs=540934)
 * Lands the traveler directly on the specific hotel search/booking page with exact dates, guests & rooms.
 */
export function buildOfficialKlookDeeplink(params: KlookDeeplinkParams): string {
  const safeAdults = Math.min(Math.max(params.adults, 1), 30);
  const safeChildren = Math.min(Math.max(params.children, 0), 20);
  const safeRooms = Math.min(Math.max(params.rooms, 1), 12);
  const subId = params.clickId ? `BookBack_${params.clickId}` : "BookBack";

  const hotelQuery = `${params.hotelName} ${params.city}`.trim();
  const klookTargetQuery = new URLSearchParams({
    query: hotelQuery,
    type: "hotel",
    check_in: params.checkIn,
    check_out: params.checkOut,
    room_num: String(safeRooms),
    adult_num: String(safeAdults),
    child_num: String(safeChildren),
  });

  const targetKlookUrl = `https://www.klook.com/search/result/?${klookTargetQuery.toString()}`;

  return (
    "https://tp.media/r?campaign_id=137&marker=740868&p=4110" +
    `&sub_id=${encodeURIComponent(subId)}` +
    "&trs=540934" +
    `&u=${encodeURIComponent(targetKlookUrl)}`
  );
}

/**
 * Direct hotel deep-link for comparative OTAs (Booking, Agoda, Trip.com, Expedia)
 * Sends exact hotel name + city + check-in/out + adults + children + rooms.
 */
export function buildComparativeOtaUrl(
  template: string,
  params: KlookDeeplinkParams
): string {
  const safeAdults = Math.min(Math.max(params.adults, 1), 30);
  const safeChildren = Math.min(Math.max(params.children, 0), 10);
  const safeRooms = Math.min(Math.max(params.rooms, 1), 10);
  const hotelQuery = encodeURIComponent(
    `${params.hotelName}, ${params.city}`.trim()
  );

  return template
    .replaceAll("{hotel_query}", hotelQuery)
    .replaceAll("{city}", encodeURIComponent(params.city || params.hotelName))
    .replaceAll("{check_in}", encodeURIComponent(params.checkIn))
    .replaceAll("{check_out}", encodeURIComponent(params.checkOut))
    .replaceAll("{adults}", String(safeAdults))
    .replaceAll("{children}", String(safeChildren))
    .replaceAll("{rooms}", String(safeRooms));
}

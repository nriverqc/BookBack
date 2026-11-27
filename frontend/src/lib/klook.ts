export const OFFICIAL_KLOOK_BASE_URL =
  "https://tp.media/r?campaign_id=137&marker=740868&p=4110&sub_id=BookBack&trs=540934&u=https%3A%2F%2Fklook.com";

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
 * Generates the official Travelpayouts/Klook affiliate link preserving:
 * campaign_id=137, marker=740868, p=4110, trs=540934 and sub_id reconciliation tracking.
 */
export function buildOfficialKlookDeeplink(params: KlookDeeplinkParams): string {
  const safeAdults = Math.min(Math.max(params.adults, 1), 30);
  const safeChildren = Math.min(Math.max(params.children, 0), 20);
  const safeRooms = Math.min(Math.max(params.rooms, 1), 12);

  const searchQuery = new URLSearchParams({
    query: `${params.hotelName} ${params.city}`.trim(),
    checkin: params.checkIn,
    checkout: params.checkOut,
    adults: String(safeAdults),
    children: String(safeChildren),
    rooms: String(safeRooms),
  });

  const targetKlookUrl = `https://www.klook.com/hotels/search/?${searchQuery.toString()}`;
  const subId = params.clickId ? `BookBack_${params.clickId}` : "BookBack";

  return (
    "https://tp.media/r?campaign_id=137&marker=740868&p=4110" +
    `&sub_id=${encodeURIComponent(subId)}` +
    "&trs=540934" +
    `&u=${encodeURIComponent(targetKlookUrl)}`
  );
}

export function buildComparativeOtaUrl(
  template: string,
  params: KlookDeeplinkParams
): string {
  const safeAdults = Math.min(Math.max(params.adults, 1), 30);
  const safeChildren = Math.min(Math.max(params.children, 0), 10);
  const safeRooms = Math.min(Math.max(params.rooms, 1), 10);

  return template
    .replaceAll("{city}", encodeURIComponent(params.city || params.hotelName))
    .replaceAll("{check_in}", encodeURIComponent(params.checkIn))
    .replaceAll("{check_out}", encodeURIComponent(params.checkOut))
    .replaceAll("{adults}", String(safeAdults))
    .replaceAll("{children}", String(safeChildren))
    .replaceAll("{rooms}", String(safeRooms));
}

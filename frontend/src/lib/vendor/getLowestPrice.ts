import { Vendor } from "@/types/vendor";

type VendorPrices = Pick<Vendor,
  | 'bridal_hair_makeup_price'
  | 'bridal_hair_price'
  | 'bridal_makeup_price'
  | 'bridesmaid_hair_makeup_price'
  | 'bridesmaid_hair_price'
  | 'bridesmaid_makeup_price'
>;

/**
 * Single source of truth for a vendor's "starting at" price, shared by the
 * directory card, the price sort, and the profile page so they always agree.
 * Returns null when the vendor lists no positive prices.
 */
export function getLowestPrice(vendor: VendorPrices): number | null {
  const prices = [
    vendor.bridal_hair_makeup_price,
    vendor.bridal_hair_price,
    vendor.bridal_makeup_price,
    vendor.bridesmaid_hair_makeup_price,
    vendor.bridesmaid_hair_price,
    vendor.bridesmaid_makeup_price,
  ].filter((price): price is number => price !== null && price !== undefined && price > 0);

  return prices.length > 0 ? Math.min(...prices) : null;
}

import { describe, it, expect } from "vitest";
import { getLowestPrice } from "@/lib/vendor/getLowestPrice";

const noPrices = {
  bridal_hair_makeup_price: null,
  bridal_hair_price: null,
  bridal_makeup_price: null,
  bridesmaid_hair_makeup_price: null,
  bridesmaid_hair_price: null,
  bridesmaid_makeup_price: null,
};

describe("getLowestPrice", () => {
  it("returns null when no prices are listed", () => {
    expect(getLowestPrice(noPrices)).toBeNull();
  });

  it("considers every service price, not just bridal makeup", () => {
    expect(
      getLowestPrice({ ...noPrices, bridal_makeup_price: 250, bridesmaid_makeup_price: 175 })
    ).toBe(175);
  });

  it("ignores zero prices", () => {
    expect(getLowestPrice({ ...noPrices, bridal_hair_price: 0, bridal_makeup_price: 300 })).toBe(300);
  });
});

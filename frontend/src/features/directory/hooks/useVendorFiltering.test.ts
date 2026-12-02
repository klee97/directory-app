import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useVendorFiltering } from "@/features/directory/hooks/useVendorFiltering";
import { LOCATION_TYPE_CITY, LOCATION_TYPE_COUNTRY, LocationResult } from "@/types/location";
import { VendorByDistance } from "@/types/vendor";
import { SORT_OPTIONS } from "@/types/sort";
import { SORT_PARAM } from "@/lib/constants";

const getParamMock = vi.fn((_key: string): string | null => null);
const setParamMock = vi.fn();
vi.mock("@/contexts/URLFiltersContext", () => ({
  useURLFiltersContext: () => ({ getParam: getParamMock, setParam: setParamMock }),
}));

const getVendorsByLocationMock = vi.fn();
vi.mock("@/features/directory/api/fetchVendorsByLocation", () => ({
  getVendorsByLocation: (...args: unknown[]) => getVendorsByLocationMock(...args),
}));

vi.mock("@/features/directory/api/searchVendors", () => ({
  filterVendorsByLocation: vi.fn((_loc, vendors) => vendors),
  isCountrySelection: (loc: LocationResult | null) => loc?.type === LOCATION_TYPE_COUNTRY,
  isStateSelection: () => false,
  searchVendors: vi.fn((_q, vendors) => vendors),
}));

// Minimal-but-real shape: getVendorPriority (used by the default sort)
// reads vendor.images.length, and the filter/sort pipeline reads
// is_premium, verified_at, tags, travels_world_wide, bridal_makeup_price,
// distance_miles. A plain {id} object only "works" by accident for
// single-element arrays, since Array.prototype.sort skips the comparator
// entirely when there's nothing to compare — it breaks the moment a test
// uses 2+ items (which is exactly what happened here).
function makeVendor(overrides: Partial<VendorByDistance> = {}): VendorByDistance {
  return {
    id: "vendor",
    images: [],
    is_premium: false,
    verified_at: null,
    tags: [],
    travels_world_wide: false,
    bridal_makeup_price: null,
    distance_miles: null,
    ...overrides,
  } as unknown as VendorByDistance;
}

const allVendors: VendorByDistance[] = [makeVendor({ id: "a" }), makeVendor({ id: "b" })];

const cityLocation: LocationResult = {
  display_name: "Boston, Massachusetts",
  lat: 42.36,
  lon: -71.06,
  address: { city: "Boston" },
  type: LOCATION_TYPE_CITY,
};

function setup(overrides: Partial<Parameters<typeof useVendorFiltering>[0]> = {}) {
  return renderHook(() =>
    useVendorFiltering({
      vendors: allVendors,
      selectedLocation: null,
      initialVendorsLocation: null,
      isLocationResolving: false,
      travelsWorldwide: false,
      selectedSkills: [],
      selectedServices: [],
      searchQuery: "",
      ...overrides,
    })
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  getParamMock.mockReturnValue(null);
});

describe("useVendorFiltering — isLocationResolving contract", () => {
  it("stays in a loading state and does not fetch while isLocationResolving is true, even with selectedLocation null", () => {
    const { result } = setup({ isLocationResolving: true, selectedLocation: null });

    expect(result.current.loading).toBe(true);
    expect(getVendorsByLocationMock).not.toHaveBeenCalled();
  });

  it("keeps the server-provided vendors visible while isLocationResolving is true, even with a known initialVendorsLocation", () => {
    const { result } = setup({
      isLocationResolving: true,
      selectedLocation: null,
      initialVendorsLocation: cityLocation,
    });

    expect(result.current.loading).toBe(true);
    expect(result.current.vendorsInRadius).toEqual(allVendors);
    expect(getVendorsByLocationMock).not.toHaveBeenCalled();
  });

  it("shows the default vendor list once resolution completes to null (terminal 'not found', not loading)", async () => {
    const { result } = setup({ isLocationResolving: false, selectedLocation: null });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.vendorsInRadius).toEqual(allVendors);
    expect(getVendorsByLocationMock).not.toHaveBeenCalled();
  });

  it("fetches vendors by location once resolution completes to a real city location", async () => {
    const nearby = makeVendor({ id: "nearby" });
    getVendorsByLocationMock.mockResolvedValue([nearby]);

    const { result } = setup({ isLocationResolving: false, selectedLocation: cityLocation });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(getVendorsByLocationMock).toHaveBeenCalledWith(cityLocation);
    expect(result.current.vendorsInRadius).toEqual([nearby]);
  });

  it("falls back to the full vendor list if getVendorsByLocation rejects", async () => {
    getVendorsByLocationMock.mockRejectedValue(new Error("fetch failed"));

    const { result } = setup({ isLocationResolving: false, selectedLocation: cityLocation });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.vendorsInRadius).toEqual(allVendors);
  });

  it("transitions loading true -> false as isLocationResolving flips from true to false", async () => {
    const { result, rerender } = renderHook(
      (props: { isLocationResolving: boolean; selectedLocation: LocationResult | null }) =>
        useVendorFiltering({
          vendors: allVendors,
          initialVendorsLocation: null,
          travelsWorldwide: false,
          selectedSkills: [],
          selectedServices: [],
          searchQuery: "",
          ...props,
        }),
      { initialProps: { isLocationResolving: true, selectedLocation: null } }
    );

    expect(result.current.loading).toBe(true);

    rerender({ isLocationResolving: false, selectedLocation: null });

    await waitFor(() => expect(result.current.loading).toBe(false));
  });
});
describe("useVendorFiltering — sort persisted in URL", () => {
  const pricedVendors = [
    makeVendor({ id: "cheap", bridal_makeup_price: 100 }),
    makeVendor({ id: "pricey", bridal_makeup_price: 500 }),
  ];

  it("defaults to the default sort when no sort param is present", () => {
    const { result } = setup();
    expect(result.current.sortOption).toBe(SORT_OPTIONS.DEFAULT);
  });

  it("restores the sort option from the URL (e.g. after navigating back)", () => {
    getParamMock.mockImplementation((key: string) =>
      key === SORT_PARAM ? SORT_OPTIONS.PRICE_DESC.name : null
    );
    const { result } = setup({ vendors: pricedVendors });

    expect(result.current.sortOption).toBe(SORT_OPTIONS.PRICE_DESC);
    expect(result.current.searchedAndSortedVendors.map((v) => v.id)).toEqual(["pricey", "cheap"]);
  });

  it("falls back to default for an unknown sort param", () => {
    getParamMock.mockImplementation((key: string) => (key === SORT_PARAM ? "bogus" : null));
    const { result } = setup();
    expect(result.current.sortOption).toBe(SORT_OPTIONS.DEFAULT);
  });

  it("writes the selected sort to the URL, and clears it for default", () => {
    const { result } = setup();

    result.current.setSortOption(SORT_OPTIONS.PRICE_ASC);
    expect(setParamMock).toHaveBeenLastCalledWith(SORT_PARAM, SORT_OPTIONS.PRICE_ASC.name);

    result.current.setSortOption(SORT_OPTIONS.DEFAULT);
    expect(setParamMock).toHaveBeenLastCalledWith(SORT_PARAM, null);
  });
});

describe("useVendorFiltering — price sort uses the displayed starting price", () => {
  // Regression: sort used bridal_makeup_price only, so a vendor with a $250
  // bridal makeup price but a $175 bridesmaid price was ranked by $250, while
  // a vendor showing $200 (via bridal hair) sorted after it.
  const grace = makeVendor({ id: "grace", bridal_makeup_price: 250, bridesmaid_makeup_price: 175 });
  const other = makeVendor({ id: "other", bridal_makeup_price: 300, bridal_hair_price: 200 });
  const unpriced = makeVendor({ id: "unpriced" });

  it("sorts low to high by lowest listed price, unpriced last", () => {
    getParamMock.mockImplementation((key: string) =>
      key === SORT_PARAM ? SORT_OPTIONS.PRICE_ASC.name : null
    );
    const { result } = setup({ vendors: [unpriced, other, grace] });
    expect(result.current.searchedAndSortedVendors.map((v) => v.id)).toEqual(["grace", "other", "unpriced"]);
  });

  it("sorts high to low by lowest listed price, unpriced last", () => {
    getParamMock.mockImplementation((key: string) =>
      key === SORT_PARAM ? SORT_OPTIONS.PRICE_DESC.name : null
    );
    const { result } = setup({ vendors: [unpriced, grace, other] });
    expect(result.current.searchedAndSortedVendors.map((v) => v.id)).toEqual(["other", "grace", "unpriced"]);
  });
});

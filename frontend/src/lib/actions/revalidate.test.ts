import { describe, it, expect, vi, beforeEach } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  invalidateVendor: vi.fn(),
  invalidateVendors: vi.fn(),
  invalidateBlog: vi.fn(),
}));

vi.mock("@/lib/auth/requireAdmin", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("@/lib/cache/invalidate", () => ({
  invalidateVendor: mocks.invalidateVendor,
  invalidateVendors: mocks.invalidateVendors,
  invalidateBlog: mocks.invalidateBlog,
}));

import { revalidateVendor, revalidateVendors, revalidateBlog } from "./revalidate";

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
  mocks.requireAdmin.mockResolvedValue({});
});

describe.each([
  ["revalidateVendor", () => revalidateVendor("acme"), mocks.invalidateVendor, ["acme"]],
  ["revalidateVendors", () => revalidateVendors(), mocks.invalidateVendors, []],
])("%s", (_name, call, invalidate, args) => {
  it("invalidates for an admin", async () => {
    await call();
    expect(invalidate).toHaveBeenCalledWith(...args);
  });

  it("does not invalidate when the admin check throws", async () => {
    mocks.requireAdmin.mockRejectedValue(new Error("Not an admin"));

    await expect(call()).rejects.toThrow("Not an admin");
    expect(invalidate).not.toHaveBeenCalled();
  });
});

describe("revalidateBlog", () => {
  it("invalidates without admin check", async () => {
    await revalidateBlog();
    expect(mocks.invalidateBlog).toHaveBeenCalled();
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
  })
});
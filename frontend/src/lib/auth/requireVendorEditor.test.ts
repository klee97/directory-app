import { describe, it, expect, vi, beforeEach } from "vitest";
import { createChainable } from "@/lib/test-helpers/mockSupabaseChain";

const mockCreateServerClient = vi.fn();
const mockGetCurrentUser = vi.fn();

vi.mock("@/lib/supabase/clients/serverClient", () => ({
  createServerClient: (...args: unknown[]) => mockCreateServerClient(...args),
}));
vi.mock("@/lib/auth/getUser", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

import { requireVendorEditor, vendorEditorErrorMessage } from "@/lib/auth/requireVendorEditor";
import { ForbiddenError, UnauthorizedError } from "@/lib/auth/requireAdmin";

const USER = { userId: "user-1", email: "v@example.com" };

function mockProfile(
  profile: { vendor_id: string | null; role: string; is_admin: boolean | null } | null,
  error: unknown = null
) {
  const chain = createChainable({ data: profile, error });
  mockCreateServerClient.mockResolvedValue({ from: vi.fn(() => chain) });
  return chain;
}

beforeEach(() => {
  vi.clearAllMocks();
  mockGetCurrentUser.mockResolvedValue(USER);
});

describe("requireVendorEditor", () => {
  it("rejects a signed-out caller", async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    await expect(requireVendorEditor("HMUA-1")).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("rejects an empty vendor id", async () => {
    mockProfile({ vendor_id: "HMUA-1", role: "vendor", is_admin: false });
    await expect(requireVendorEditor("")).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("rejects when the profile lookup fails", async () => {
    mockProfile(null, new Error("db down"));
    await expect(requireVendorEditor("HMUA-1")).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("allows the vendor's own account", async () => {
    const chain = mockProfile({ vendor_id: "HMUA-1", role: "vendor", is_admin: false });
    await expect(requireVendorEditor("HMUA-1")).resolves.toEqual({ user: USER, isAdmin: false });
    // The profile looked up is the session user's, not anything the caller sent.
    expect(chain.eq).toHaveBeenCalledWith("id", USER.userId);
  });

  it("rejects a vendor editing someone else's listing", async () => {
    mockProfile({ vendor_id: "HMUA-2", role: "vendor", is_admin: false });
    await expect(requireVendorEditor("HMUA-1")).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("rejects a customer", async () => {
    mockProfile({ vendor_id: null, role: "user", is_admin: false });
    await expect(requireVendorEditor("HMUA-1")).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("allows an admin by role", async () => {
    mockProfile({ vendor_id: null, role: "admin", is_admin: false });
    await expect(requireVendorEditor("HMUA-1")).resolves.toEqual({ user: USER, isAdmin: true });
  });

  it("allows an admin by the legacy is_admin flag", async () => {
    mockProfile({ vendor_id: null, role: "user", is_admin: true });
    await expect(requireVendorEditor("HMUA-1")).resolves.toEqual({ user: USER, isAdmin: true });
  });
});

describe("vendorEditorErrorMessage", () => {
  it("maps guard errors to user-facing messages", () => {
    expect(vendorEditorErrorMessage(new UnauthorizedError())).toMatch(/logged in/);
    expect(vendorEditorErrorMessage(new ForbiddenError())).toMatch(/permission/);
  });

  it("rethrows anything else", () => {
    const boom = new Error("boom");
    expect(() => vendorEditorErrorMessage(boom)).toThrow(boom);
  });
});

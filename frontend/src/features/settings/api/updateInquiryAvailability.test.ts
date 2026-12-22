import { describe, it, expect, vi, beforeEach } from "vitest";
import { createChainable } from "@/lib/test-helpers/mockSupabaseChain";
import { ForbiddenError, UnauthorizedError } from "@/lib/auth/requireAdmin";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  invalidateVendor: vi.fn(),
  requireVendorEditor: vi.fn(),
}));

vi.mock("@/lib/supabase/clients/serverClient", () => ({
  createServerClient: vi.fn(async () => ({ from: mocks.from })),
}));
vi.mock("@/lib/cache/invalidate", () => ({ invalidateVendor: mocks.invalidateVendor }));
vi.mock("@/lib/auth/requireVendorEditor", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/requireVendorEditor")>()),
  requireVendorEditor: mocks.requireVendorEditor,
}));

import { updateInquiryAvailability } from "./updateInquiryAvailability";

const errorSpy = vi.spyOn(console, "error").mockImplementation(() => { });

const queueUpdate = (
  error: { message: string } | null = null,
  data: { slug: string | null } | null = error ? null : { slug: "acme" }
) => {
  const chain = createChainable<{ slug: string | null }>({ data, error });
  mocks.from.mockReturnValueOnce(chain);
  return chain;
};

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
  errorSpy.mockClear();
  mocks.invalidateVendor.mockResolvedValue(undefined);
  mocks.requireVendorEditor.mockResolvedValue({ user: { userId: "u1" }, isAdmin: false });
});

describe("updateInquiryAvailability: authorization", () => {
  it("checks the caller may edit the vendor", async () => {
    queueUpdate();

    await updateInquiryAvailability("HMUA-1", true);

    expect(mocks.requireVendorEditor).toHaveBeenCalledWith("HMUA-1");
  });

  it("refuses signed-out callers without touching the DB", async () => {
    mocks.requireVendorEditor.mockRejectedValue(new UnauthorizedError("Not signed in"));

    const result = await updateInquiryAvailability("HMUA-1", true);

    expect(result).toEqual({ error: "You must be logged in to perform this action" });
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.invalidateVendor).not.toHaveBeenCalled();
  });

  it("refuses callers who don't own the vendor", async () => {
    mocks.requireVendorEditor.mockRejectedValue(new ForbiddenError("nope"));

    const result = await updateInquiryAvailability("HMUA-1", true);

    expect(result).toEqual({ error: "You do not have permission to edit this vendor" });
    expect(mocks.from).not.toHaveBeenCalled();
  });
});

describe("updateInquiryAvailability: database update", () => {
  it("clears inquiries_opted_out_at when enabling", async () => {
    const chain = queueUpdate();

    await updateInquiryAvailability("HMUA-1", true);

    expect(mocks.from).toHaveBeenCalledWith("vendors");
    expect(chain.update).toHaveBeenCalledWith({ inquiries_opted_out_at: null });
    expect(chain.eq).toHaveBeenCalledWith("id", "HMUA-1");
  });

  it("stamps inquiries_opted_out_at with an ISO timestamp when disabling", async () => {
    const chain = queueUpdate();

    await updateInquiryAvailability("HMUA-1", false);

    expect(chain.update).toHaveBeenCalledWith({
      inquiries_opted_out_at: expect.stringMatching(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
      ),
    });
  });
});

describe("updateInquiryAvailability: results and cache", () => {
  it("returns { error: null } and invalidates the vendor by its DB slug on success", async () => {
    queueUpdate();

    const result = await updateInquiryAvailability("HMUA-1", true);

    expect(result).toEqual({ error: null });
    expect(mocks.invalidateVendor).toHaveBeenCalledWith("acme");
  });

  it("returns a generic error and does not invalidate when the update fails", async () => {
    queueUpdate({ message: "connection reset" });

    const result = await updateInquiryAvailability("HMUA-1", true);

    expect(result).toEqual({
      error: "Failed to update inquiry settings. Please try again later.",
    });
    expect(result.error).not.toContain("connection reset"); // no DB details leak to the client
    expect(mocks.invalidateVendor).not.toHaveBeenCalled();
  });

  it("returns a generic error when no row was updated", async () => {
    queueUpdate(null, null);

    const result = await updateInquiryAvailability("HMUA-1", true);

    expect(result.error).toBeTruthy();
    expect(mocks.invalidateVendor).not.toHaveBeenCalled();
  });

  it("succeeds without invalidating or logging when the vendor has no slug", async () => {
    queueUpdate(null, { slug: null });

    const result = await updateInquiryAvailability("HMUA-1", true);

    expect(result).toEqual({ error: null });
    expect(mocks.invalidateVendor).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("still succeeds, and logs, when invalidation throws", async () => {
    queueUpdate();
    mocks.invalidateVendor.mockRejectedValue(new Error("cache down"));

    const result = await updateInquiryAvailability("HMUA-1", true);

    expect(result).toEqual({ error: null });
    expect(mocks.invalidateVendor).toHaveBeenCalledWith("acme");
    expect(errorSpy).toHaveBeenCalled();
  });
});

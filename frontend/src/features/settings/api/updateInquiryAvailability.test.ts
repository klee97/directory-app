import { describe, it, expect, vi, beforeEach } from "vitest";
import { createChainable } from "@/lib/test-helpers/mockSupabaseChain";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  invalidateVendor: vi.fn(),
}));

vi.mock("@/lib/supabase/clients/serverClient", () => ({
  createServerClient: vi.fn(async () => ({ from: mocks.from })),
}));
vi.mock("@/lib/cache/invalidate", () => ({ invalidateVendor: mocks.invalidateVendor }));

import { updateInquiryAvailability } from "./updateInquiryAvailability";

const errorSpy = vi.spyOn(console, "error").mockImplementation(() => { });

const queueUpdate = (error: { message: string } | null = null) => {
  const chain = createChainable<unknown>({ data: null, error });
  mocks.from.mockReturnValueOnce(chain);
  return chain;
};

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
  errorSpy.mockClear();
  mocks.invalidateVendor.mockResolvedValue(undefined);
});

describe("updateInquiryAvailability: database update", () => {
  it("clears inquiries_opted_out_at when enabling", async () => {
    const chain = queueUpdate();

    await updateInquiryAvailability("HMUA-1", true, "acme");

    expect(mocks.from).toHaveBeenCalledWith("vendors");
    expect(chain.update).toHaveBeenCalledWith({ inquiries_opted_out_at: null });
    expect(chain.eq).toHaveBeenCalledWith("id", "HMUA-1");
  });

  it("stamps inquiries_opted_out_at with an ISO timestamp when disabling", async () => {
    const chain = queueUpdate();

    await updateInquiryAvailability("HMUA-1", false, "acme");

    expect(chain.update).toHaveBeenCalledWith({
      inquiries_opted_out_at: expect.stringMatching(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
      ),
    });
  });
});

describe("updateInquiryAvailability: results and cache", () => {
  it("returns { error: null } and invalidates the vendor on success", async () => {
    queueUpdate();

    const result = await updateInquiryAvailability("HMUA-1", true, "acme");

    expect(result).toEqual({ error: null });
    expect(mocks.invalidateVendor).toHaveBeenCalledWith("acme");
  });

  it("returns a generic error and does not invalidate when the update fails", async () => {
    queueUpdate({ message: "connection reset" });

    const result = await updateInquiryAvailability("HMUA-1", true, "acme");

    expect(result).toEqual({
      error: "Failed to update inquiry settings. Please try again later.",
    });
    expect(result.error).not.toContain("connection reset"); // no DB details leak to the client
    expect(mocks.invalidateVendor).not.toHaveBeenCalled();
  });

  it("skips invalidation when no slug is provided", async () => {
    queueUpdate();

    const result = await updateInquiryAvailability("HMUA-1", true, undefined);

    expect(result).toEqual({ error: null });
    expect(mocks.invalidateVendor).not.toHaveBeenCalled();
  });

  it("still succeeds, and logs, when invalidation throws", async () => {
    queueUpdate();
    mocks.invalidateVendor.mockRejectedValue(new Error("cache down"));

    const result = await updateInquiryAvailability("HMUA-1", true, "acme");

    expect(result).toEqual({ error: null });
    expect(mocks.invalidateVendor).toHaveBeenCalledWith("acme");
    expect(errorSpy).toHaveBeenCalled();
  });
});
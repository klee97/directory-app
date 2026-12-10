import { describe, it, expect, vi, beforeEach } from "vitest";

const mocks = vi.hoisted(() => ({
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  revalidateTag: mocks.revalidateTag,
  revalidatePath: mocks.revalidatePath,
}));

import { invalidateVendor, invalidateVendors, invalidateBlog } from "./invalidate";

beforeEach(() => {
  mocks.revalidateTag.mockReset();
  mocks.revalidatePath.mockReset();
});

describe("invalidateVendor", () => {
  it("expires the vendor tag, the list tag, and the vendor page", async () => {
    await invalidateVendor("acme");

    expect(mocks.revalidateTag).toHaveBeenCalledWith("vendor-acme", { expire: 0 });
    expect(mocks.revalidateTag).toHaveBeenCalledWith("all-vendors", { expire: 0 });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/vendors/acme");
  });

  it("trims the slug", async () => {
    await invalidateVendor("  acme  ");

    expect(mocks.revalidateTag).toHaveBeenCalledWith("vendor-acme", { expire: 0 });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/vendors/acme");
  });

  it.each(["", "   "])("rejects an empty slug (%j) without invalidating anything", async (slug) => {
    await expect(async () => invalidateVendor(slug)).rejects.toThrow("Vendor slug is required");

    expect(mocks.revalidateTag).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});

describe("invalidateVendors", () => {
  it("expires the list tag and every vendor page", async () => {
    await invalidateVendors();

    expect(mocks.revalidateTag).toHaveBeenCalledWith("all-vendors", { expire: 0 });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/vendors");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/vendors/[slug]", "page");
  });
});

describe("invalidateBlog", () => {
  it("expires the posts tag and every blog surface", async () => {
    await invalidateBlog();

    expect(mocks.revalidateTag).toHaveBeenCalledWith("all-posts", { expire: 0 });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/blog");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/blog/[slug]", "page");
  });
});
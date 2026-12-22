"use server";
import { invalidateVendor } from "@/lib/cache/invalidate";
import { createServerClient } from "@/lib/supabase/clients/serverClient";
import { requireVendorEditor, vendorEditorErrorMessage } from "@/lib/auth/requireVendorEditor";

export async function updateInquiryAvailability(vendorId: string, enabled: boolean) {
  try {
    await requireVendorEditor(vendorId);
  } catch (err) {
    return { error: vendorEditorErrorMessage(err) };
  }

  const supabase = await createServerClient();

  const { data, error } = await supabase
    .from("vendors")
    .update({
      inquiries_opted_out_at: enabled ? null : new Date().toISOString(),
    })
    .eq("id", vendorId)
    .select("slug")
    .single();

  if (error || !data) {
    return { error: 'Failed to update inquiry settings. Please try again later.' };
  }

  // A vendor without a slug has no public page, so there's no cache to clear.
  if (!data.slug) {
    return { error: null };
  }

  // Invalidate using the slug read back from the DB, not one supplied by the
  // client, so callers can't bust the cache for an arbitrary vendor.
  try {
    await invalidateVendor(data.slug);
  } catch (cacheError) {
    console.error(`updateInquiryAvailability: invalidateVendor failed for "${data.slug}" (non-critical):`, cacheError);
  }

  return { error: null };
}

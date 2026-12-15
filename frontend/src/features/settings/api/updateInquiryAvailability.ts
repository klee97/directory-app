"use server";
import { createServerClient } from "@/lib/supabase/clients/serverClient";
import { requireVendorEditor, vendorEditorErrorMessage } from "@/lib/auth/requireVendorEditor";
import { revalidateVendor } from "@/lib/cache/revalidate";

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

  // Revalidate here rather than from the client, so the cache-busting
  // function never has to be exposed as its own public action.
  try {
    await revalidateVendor(data.slug);
  } catch (e) {
    console.error(`updateInquiryAvailability: revalidateVendor failed for "${data.slug}":`, e);
  }

  return { error: null };
}

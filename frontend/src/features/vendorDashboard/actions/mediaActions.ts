"use server";

import { requireVendorEditor, vendorEditorErrorMessage } from "@/lib/auth/requireVendorEditor";
import { createServerClient } from "@/lib/supabase/clients/serverClient";


export async function updateMediaConsent({
  mediaId,
  credits,
  consentGiven,
}: {
  mediaId: string;
  credits: string | null;
  consentGiven: boolean;
}) {
  const supabaseServerClient = await createServerClient();

  // mediaId comes from the caller, so look up which vendor it belongs to and
  // check the caller may edit that vendor before touching it.
  const { data: media, error: mediaError } = await supabaseServerClient
    .from("vendor_media")
    .select("vendor_id")
    .eq("id", mediaId)
    .maybeSingle();

  if (mediaError || !media?.vendor_id) {
    return { success: false, error: "Media not found" };
  }

  try {
    await requireVendorEditor(media.vendor_id);
  } catch (err) {
    return { success: false, error: vendorEditorErrorMessage(err) };
  }

  const { data: updated, error } = await supabaseServerClient
    .from("vendor_media")
    .update({ consent_given: consentGiven, credits })
    .eq("id", mediaId)
    .eq("vendor_id", media.vendor_id)
    .select("id");

  if (error) {
    console.error(`updateMediaConsent: failed to update media ${mediaId}:`, error);
    return { success: false, error: "Failed to update media consent. Please try again later." };
  }

  // Zero rows means the media moved to another vendor after the check above,
  // so nothing was saved: don't report success.
  if (!updated?.length) {
    return { success: false, error: "Media not found" };
  }

  return { success: true };
}

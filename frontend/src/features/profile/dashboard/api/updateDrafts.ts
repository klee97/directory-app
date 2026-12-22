"use server";
import { VendorDraft } from '@/types/vendorDraft';
import { createServerClient } from '@/lib/supabase/clients/serverClient';
import { VendorFormData } from '@/types/vendorFormData';
import { formDataToDraft } from '@/lib/profile/formToDraftTranslator';
import { updateVendor } from '@/features/profile/common/api/updateVendor';
import { draftToVendorInput } from '@/lib/profile/draftToVendorInputTranslator';
import { getCurrentUser } from '@/lib/auth/getUser';
import { requireVendorEditor, vendorEditorErrorMessage } from '@/lib/auth/requireVendorEditor';


/**
 * These are public endpoints, so the user id comes from the session, never
 * from the caller, and the caller must own the vendor (or be an admin).
 */
export async function loadUnpublishedDraft(
  vendorId: string
): Promise<VendorDraft | null> {
  const { user } = await requireVendorEditor(vendorId);
  const supabaseServerClient = await createServerClient();
  // Just check if unpublished draft exists
  const { data: draft } = await supabaseServerClient
    .from('vendor_drafts')
    .select('*')
    .eq('vendor_id', vendorId)
    .eq('user_id', user.userId)
    .eq('is_published', false) // Only load unpublished
    .single();

  return draft; // null if no unpublished draft
}

export async function createOrUpdateDraft(
  formData: VendorFormData,
  vendorId: string,
  existingDraftId: string | null
): Promise<{ draft: VendorDraft; error?: never } | { draft?: never; error: string }> {
  // Return errors rather than throw: Next.js hides a thrown server action's
  // message in production, and the caller needs it to tell the user.
  let user;
  try {
    ({ user } = await requireVendorEditor(vendorId));
  } catch (err) {
    return { error: vendorEditorErrorMessage(err) };
  }
  const supabaseServerClient = await createServerClient();

  // Convert formData to draft
  const draftData = formDataToDraft(formData, vendorId, user.userId, existingDraftId);
  const { data, error } = await supabaseServerClient
    .from('vendor_drafts')
    .upsert(draftData, {
      onConflict: 'vendor_id,user_id'
    })
    .select()
    .single();

  if (error || !data) {
    console.error(`createOrUpdateDraft: failed to save draft for vendor ${vendorId}:`, error);
    return { error: 'Failed to save draft. Please try again later.' };
  }
  return { draft: data };
}

/**
 * Publish draft to live vendor table
 */
export async function publishDraft(
  draftId: string
): Promise<{ success: boolean; error?: string }> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { success: false, error: 'You must be logged in to perform this action' };
  }

  const supabaseServerClient = await createServerClient();

  try {
    // Load draft — only the caller's own. updateVendor below then checks the
    // caller may still edit the draft's vendor.
    const { data: draft, error: loadError } = await supabaseServerClient
      .from('vendor_drafts')
      .select('*')
      .eq('id', draftId)
      .eq('user_id', currentUser.userId)
      .single();

    if (loadError || !draft) {
      return { success: false, error: 'Draft not found' };
    }

    // Convert draft to VendorDataInput format
    const vendorInput = draftToVendorInput(draft);

    // Extract vendor lookup info
    const vendorLookup = {
      id: draft.vendor_id,
    };
    // Get vendor tags if they exist in draft
    const tags = draft.tags ?? [];
    const images = draft.images ?? [];

    // Reuse the existing updateVendor function
    const result = await updateVendor(
      vendorLookup,
      vendorInput,
      null, // first name of vendor
      null, // last name of vendor
      tags,
      images
    );

    if (!result.success) {
      return {
        success: false,
        error: result.error || 'Failed to update vendor'
      };
    }


    // Mark draft as published
    const { error: markError } = await supabaseServerClient
      .from('vendor_drafts')
      .update({ is_published: true })
      .eq('id', draftId);

    if (markError) {
      console.error('Failed to mark draft as published:', markError);
      // Don't fail the whole operation if this fails
    }

    return { success: true };
  } catch (error) {
    console.error('Error publishing draft:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

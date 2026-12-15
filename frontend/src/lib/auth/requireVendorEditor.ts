import "server-only";

import { CurrentUser, getCurrentUser } from "@/lib/auth/getUser";
import { ForbiddenError, UnauthorizedError } from "@/lib/auth/requireAdmin";
import { getUserRole, isAdminRole } from "@/lib/auth/userRole";
import { createServerClient } from "@/lib/supabase/clients/serverClient";

export interface VendorEditorResult {
  user: CurrentUser;
  isAdmin: boolean;
}

/**
 * Guard for server actions that change a vendor's data.
 *
 * Server actions are public POST endpoints: any argument (vendor id, user id,
 * draft id...) can be forged by the caller. So the caller's identity must come
 * from the session, and access to `vendorId` must be checked here, not assumed
 * from the UI that rendered the button.
 *
 * Allows the vendor's own account (`profiles.vendor_id`) or an admin. "Admin"
 * accepts both the `role` column (what `requireAdmin` and the admin pages use)
 * and the legacy `is_admin` flag (what `createVendor` and `requireVendorAccess`
 * use), so neither group of admins loses access.
 *
 * Throws `UnauthorizedError` (no session) or `ForbiddenError` (signed in, but
 * not allowed).
 */
export async function requireVendorEditor(vendorId: string): Promise<VendorEditorResult> {
  const user = await getCurrentUser();
  if (!user) {
    throw new UnauthorizedError("Not signed in");
  }

  if (!vendorId) {
    throw new ForbiddenError("No vendor given");
  }

  const supabase = await createServerClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("vendor_id, role, is_admin")
    .eq("id", user.userId)
    .single();

  if (error || !profile) {
    throw new ForbiddenError("No profile found for user");
  }

  const isAdmin = isAdminRole(getUserRole(profile)) || profile.is_admin === true;
  if (isAdmin) {
    return { user, isAdmin };
  }

  if (profile.vendor_id !== vendorId) {
    throw new ForbiddenError("Not allowed to edit this vendor");
  }

  return { user, isAdmin };
}

/** User-facing message for a guard failure; rethrows anything else. */
export function vendorEditorErrorMessage(err: unknown): string {
  if (err instanceof UnauthorizedError) return "You must be logged in to perform this action";
  if (err instanceof ForbiddenError) return "You do not have permission to edit this vendor";
  throw err;
}

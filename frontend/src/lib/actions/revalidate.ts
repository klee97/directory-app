'use server';

import { requireAdmin } from '@/lib/auth/requireAdmin';
import { invalidateVendor, invalidateVendors, invalidateBlog } from '@/lib/cache/invalidate';
import { isDevOrPreview } from '../env/env';

export async function revalidateVendor(slug: string) {
  await requireAdmin();
  await invalidateVendor(slug);
}

export async function revalidateVendors() {
  await requireAdmin();
  await invalidateVendors();
}

export async function revalidateBlog() {
  if (!isDevOrPreview()) {
    await requireAdmin();
  }
  await invalidateBlog();
}
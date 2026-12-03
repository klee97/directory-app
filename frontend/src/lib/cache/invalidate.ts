import 'server-only';
import { revalidatePath, revalidateTag } from 'next/cache';

export async function invalidateVendor(slug: string) {
  const clean = slug.trim();
  if (!clean) throw new Error('Vendor slug is required');

  revalidateTag(`vendor-${clean}`, { expire: 0 });
  revalidateTag('all-vendors', { expire: 0 });
  revalidatePath(`/vendors/${clean}`);
}

export async function invalidateVendors() {
  revalidateTag('all-vendors', { expire: 0 });
  revalidatePath('/vendors');
  revalidatePath('/vendors/[slug]', 'page');
}

export async function invalidateBlog() {
  revalidateTag('all-posts', { expire: 0 });
  revalidatePath('/');
  revalidatePath('/blog');
  revalidatePath('/blog/[slug]', 'page');
}
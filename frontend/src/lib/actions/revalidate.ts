'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin } from '../auth/requireAdmin';

export async function revalidateVendor(slug: string) {
  await requireAdmin();
  const clean = slug.trim();
  if (!clean) throw new Error('Vendor slug is required');

  revalidateTag(`vendor-${clean}`, { expire: 0 });
  revalidateTag('all-vendors', { expire: 0 });
  revalidatePath(`/vendors/${clean}`);
}

export async function revalidateVendors() {
  await requireAdmin();
  revalidateTag('all-vendors', { expire: 0 });
  revalidatePath('/vendors');
  revalidatePath('/vendors/[slug]', 'page');
}

export async function revalidateBlog() {
  await requireAdmin();
  revalidateTag('all-posts', { expire: 0 })
  revalidatePath('/')             // refreshes the blog carousel on the landing page
  revalidatePath('/blog')         // refreshes the article table
  revalidatePath('/blog/[slug]', 'page')  // refreshes all post pages
}
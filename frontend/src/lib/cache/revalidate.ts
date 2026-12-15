import "server-only";

import { revalidatePath, revalidateTag } from 'next/cache';

// Plain server functions, deliberately NOT a "use server" file: exporting
// these from one would make each a public endpoint that anyone could hit to
// flush the cache. Call them from route handlers or server actions that have
// already checked the caller. Client-callable wrappers live in
// `@/lib/actions/revalidate`.

export async function revalidateVendor(slug: string) {
  revalidateTag(`vendor-${slug}`, { expire: 0 });
  revalidateTag('all-vendors', { expire: 0 });
  revalidatePath(`/vendors/${slug}`);
}

export async function revalidateVendors() {
  revalidateTag('all-vendors', { expire: 0 });
}

export async function revalidateBlog() {
  revalidateTag('all-posts', { expire: 0 })
  revalidatePath('/')             // refreshes the blog carousel on the landing page
  revalidatePath('/blog')         // refreshes the article table
  revalidatePath('/blog/[slug]', 'page')  // refreshes all post pages
}

'use server';

import { isDevelopment, isDevOrPreview } from '@/lib/env/env';
import { revalidateBlog, revalidateVendors } from '@/lib/cache/revalidate';

// Client-callable cache refreshes for the dev/preview tooling (the blog
// "Refresh Posts" button and the navbar DevTools). Hiding the button is not
// enough: the action is still a public POST endpoint, so the environment is
// re-checked here and the call is refused in production. Production refreshes
// go through the secret-protected /api/revalidate* routes.

export async function refreshBlogCache() {
  if (!isDevOrPreview()) {
    throw new Error('Not available in this environment');
  }
  await revalidateBlog();
}

export async function refreshVendorsCache() {
  if (!isDevelopment()) {
    throw new Error('Not available in this environment');
  }
  await revalidateVendors();
}

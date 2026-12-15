import { apiError, apiSuccess } from '@/lib/api/respond';
import { invalidateVendor, invalidateVendors } from '@/lib/cache/invalidate';
import { NextRequest } from 'next/server';

const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET;

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (!REVALIDATE_SECRET || authHeader !== `Bearer ${REVALIDATE_SECRET}`) {
    return apiError('Unauthorized', 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body', 400);
  }

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return apiError('Request body must be a JSON object', 400);
  }
  const slug = 'slug' in body ? body.slug : undefined;

  if (slug !== undefined && (typeof slug !== 'string' || slug.trim() === '')) {
    return apiError('slug must be a non-empty string', 400);
  }

  try {
    if (slug) {
      await invalidateVendor(slug);
      return apiSuccess({ revalidated: true, slug });
    }
    await invalidateVendors();
    return apiSuccess({ revalidated: true, scope: 'all-vendors' });
  } catch (error) {
    console.error('Vendor revalidation failed:', error);
    return apiError('Revalidation failed', 500);
  }
}
import { apiError, apiSuccess } from '@/lib/api/respond';
import { invalidateBlog } from '@/lib/cache/invalidate';
import { NextRequest } from 'next/server';

const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET;

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (!REVALIDATE_SECRET || authHeader !== `Bearer ${REVALIDATE_SECRET}`) {
    return apiError('Unauthorized', 401);
  }

  invalidateBlog();
  return apiSuccess({ revalidated: true, scope: 'all-posts' });
}
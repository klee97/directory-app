import { expect, type PlaywrightWorkerArgs } from '@playwright/test';

type PlaywrightFixture = PlaywrightWorkerArgs['playwright'];

export async function refreshVendors(
  playwright: PlaywrightFixture,
  baseURL: string | undefined,
  slug?: string,
) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) throw new Error('REVALIDATE_SECRET must be set for e2e runs');

  const request = await playwright.request.newContext({ baseURL });
  try {
    const res = await request.post('/api/revalidate', {
      headers: { Authorization: `Bearer ${secret}` },
      data: slug ? { slug } : {},
    });
    expect(res.ok(), `revalidate failed: ${res.status()}`).toBe(true);
  } finally {
    await request.dispose();
  }
}
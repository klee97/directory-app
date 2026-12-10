'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import RevalidateButton from './RevalidateButton';
import { revalidateVendor, revalidateVendors } from '@/lib/actions/revalidate';

export default function VendorCacheTools() {
  const [slug, setSlug] = useState('');

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Typography variant="h3" component="h3">Vendors</Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Use this after editing a single vendor. It refreshes that vendor&apos;s page
          and the vendor list.
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
          <TextField
            size="small"
            label="Vendor slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="e.g. acme-catering"
            helperText="The last part of the vendor's URL: /vendors/<slug>"
          />
          <RevalidateButton
            label="Refresh Vendor"
            color="info"
            disabled={!slug.trim()}
            onRevalidate={() => revalidateVendor(slug)}
          />
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Use this after bulk changes or if you&apos;re unsure which vendor is stale.
          Every vendor page is rebuilt on its next visit, so the first load of each
          may be slower.
        </Typography>
        <Box>
          <RevalidateButton
            label="Refresh All Vendors"
            color="info"
            onRevalidate={revalidateVendors}
          />
        </Box>
      </Box>
    </Box>
  );
}
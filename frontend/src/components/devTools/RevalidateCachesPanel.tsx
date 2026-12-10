"use client";

import Box from "@mui/material/Box/Box";
import Typography from "@mui/material/Typography/Typography";
import VendorCacheTools from "./VendorCacheTools";
import { revalidateBlog } from "@/lib/actions/revalidate";
import RevalidateButton from "./RevalidateButton";


const RevalidateCachesPanel = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        textAlign: 'left',
        '& > p': { marginBottom: 2 },
      }}
    >
      <Typography variant="h2" component="h2" gutterBottom>
        Revalidate Vendor and Blog Caches
      </Typography>
      <Typography variant="body1" gutterBottom>
        This panel allows you to revalidate the caches for vendors and blog posts. These work per-environment, so if you are in production, it will revalidate the production caches, and if you are in preview, it will revalidate the preview caches.
      </Typography>
      <VendorCacheTools />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 4 }}>
        <Typography variant="h3" component="h3">Blog</Typography>
        <Box>
          <RevalidateButton
            label="Refresh Blog"
            color="info"
            onRevalidate={revalidateBlog}
          />
        </Box>
      </Box>
    </Box>
  )
};



export default RevalidateCachesPanel;
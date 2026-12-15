import Container from '@mui/material/Container';
import Button from '@mui/material/Button';
import { requireAdminForPage } from '@/lib/auth/requireAdminForPage';
import RevalidateCachesPanel from '@/components/devTools/RevalidateCachesPanel';

export default async function RevalidateCaches() {
  await requireAdminForPage('/admin/revalidate');

  return (
    <Container maxWidth="lg">
      <br />
      <Button variant="text" href="/admin" color='secondary'>
        Back to Admin Dashboard
      </Button>
      <RevalidateCachesPanel />
    </Container>
  );
}
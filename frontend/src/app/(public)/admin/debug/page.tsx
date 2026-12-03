import EnvDebugPanel from '@/components/devTools/EnvDebugPanel';
import { requireAdminForPage } from '@/lib/auth/requireAdminForPage';


export default async function EnvDebugPage() {
  await requireAdminForPage('/admin/debug');

  return <EnvDebugPanel />
}
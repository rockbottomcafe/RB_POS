import { getTables } from '@/lib/actions';
import { FloorPlanClient } from './components/FloorPlanClient';

export default async function FloorPlanPage() {
  const tables = await getTables();

  return (
    <div className="rounded-lg bg-gradient-to-br from-red-50 to-background p-4 sm:p-6">
      <h1 className="text-3xl font-bold mb-6 font-headline">Floor Plan</h1>
      <FloorPlanClient initialTables={tables} />
    </div>
  );
}

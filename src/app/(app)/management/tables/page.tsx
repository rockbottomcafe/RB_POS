import { getTables } from "@/lib/actions";
import { TableManagementClient } from "./components/TableManagementClient";

export default async function TableManagementPage() {
  const tables = await getTables();
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 font-headline">Table Management</h1>
      <TableManagementClient initialTables={tables} />
    </div>
  );
}

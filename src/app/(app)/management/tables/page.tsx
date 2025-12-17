import { getTables } from "@/lib/actions";
import { TableManagementClient } from "./components/TableManagementClient";

export default async function TableManagementPage() {
  const tables = await getTables();
  return (
    <div className="p-8 rounded-lg" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1595179730140-7ab9b38484f9?q=80&w=2070&auto=format&fit=crop')", backgroundSize: 'cover' }}>
      <div className="bg-white/80 backdrop-blur-sm p-6 rounded-lg">
        <h1 className="text-3xl font-bold mb-6 font-headline text-gray-800">Table Management</h1>
        <TableManagementClient initialTables={tables} />
      </div>
    </div>
  );
}

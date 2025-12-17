import { getMenuItems } from "@/lib/actions";
import { MenuManagementClient } from "./components/MenuManagementClient";

export default async function ManagementPage() {
  const menuItems = await getMenuItems();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 font-headline">Menu Management</h1>
      <MenuManagementClient initialMenuItems={menuItems} />
    </div>
  );
}

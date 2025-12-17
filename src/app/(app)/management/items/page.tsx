import { getMenuItems } from "@/lib/actions";
import { MenuManagementClient } from "../components/MenuManagementClient";

export default async function MenuItemsPage() {
  const menuItems = await getMenuItems();

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 font-headline">Menu Items</h1>
      <MenuManagementClient initialMenuItems={menuItems} />
    </div>
  );
}

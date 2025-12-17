import { getMenuItems } from "@/lib/actions";
import { MenuManagementClient } from "./components/MenuManagementClient";
import { redirect } from "next/navigation";

export default async function ManagementPage() {
  redirect('/management/items');
}

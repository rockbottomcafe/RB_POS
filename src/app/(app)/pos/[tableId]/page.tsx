import { getMenuItems, getTableDetails } from "@/lib/actions";
import { PosClient } from "./components/PosClient";
import { notFound } from "next/navigation";

type PosPageProps = {
  params: {
    tableId: string;
  };
};

export default async function PosPage({ params }: PosPageProps) {
  const tableId = parseInt(params.tableId, 10);
  if (isNaN(tableId)) {
    notFound();
  }

  const menuItems = await getMenuItems();
  const tableDetails = await getTableDetails(tableId);

  if (!tableDetails.table) {
    notFound();
  }

  return (
    <PosClient
      menuItems={menuItems}
      table={tableDetails.table}
      initialOrder={tableDetails.order}
      initialOrderItems={tableDetails.items}
    />
  );
}

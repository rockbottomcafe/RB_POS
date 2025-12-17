import { getOrderHistory } from "@/lib/actions";
import { HistoryClient } from "./components/HistoryClient";
import { History } from "lucide-react";

export default async function OrderHistoryPage() {
  const orders = await getOrderHistory();

  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
            <History className="w-8 h-8" />
            Order History
        </h1>
        <p className="text-muted-foreground">View and manage past orders.</p>
      </div>
      <HistoryClient initialOrders={orders} />
    </div>
  );
}

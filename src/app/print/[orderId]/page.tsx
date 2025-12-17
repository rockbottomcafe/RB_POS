import { getOrderForPrint } from "@/lib/actions";
import { notFound } from "next/navigation";
import { PrintReceipt } from "./components/PrintReceipt";

export default async function PrintPage({ params }: { params: { orderId: string } }) {
  const orderId = parseInt(params.orderId, 10);
  if (isNaN(orderId)) {
    notFound();
  }

  const data = await getOrderForPrint(orderId);

  if (!data) {
    notFound();
  }

  return <PrintReceipt {...data} />;
}

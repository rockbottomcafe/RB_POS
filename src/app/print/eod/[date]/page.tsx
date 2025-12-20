
import { getEodReport, EodReportData } from "@/lib/actions";
import { notFound } from "next/navigation";
import { format, parseISO } from "date-fns";

const EodPrintReceipt = ({ reportData }: { reportData: EodReportData }) => {
  return (
    <div style={{ width: '80mm', fontFamily: 'monospace', color: 'black', padding: '10px' }}>
        <div className="text-center space-y-1 mb-2">
            <h1 className="text-lg font-bold">End of Day Report</h1>
            <p className="text-sm">{format(parseISO(reportData.date), 'PPP')}</p>
        </div>

        <hr className="border-dashed border-black"/>
        <h2 className="text-center font-bold my-1">SALES SUMMARY</h2>
        <hr className="border-dashed border-black"/>
        
        <table className="w-full my-2 text-sm">
            <tbody>
                <tr><td className="text-left">Total Sales:</td><td className="text-right">₹{reportData.totalSales.toFixed(2)}</td></tr>
                <tr><td className="text-left">Total Orders:</td><td className="text-right">{reportData.totalOrders}</td></tr>
                <tr><td className="text-left">Total Discounts:</td><td className="text-right">₹{reportData.totalDiscount.toFixed(2)}</td></tr>
            </tbody>
        </table>
        
        <hr className="border-dashed border-black"/>
        <h2 className="text-center font-bold my-1">PAYMENT METHODS</h2>
        <hr className="border-dashed border-black"/>

        <table className="w-full my-2 text-sm">
            <tbody>
                <tr><td className="text-left">Cash:</td><td className="text-right">₹{reportData.paymentBreakdown.Cash.toFixed(2)}</td></tr>
                <tr><td className="text-left">Card:</td><td className="text-right">₹{reportData.paymentBreakdown.Card.toFixed(2)}</td></tr>
                <tr><td className="text-left">UPI:</td><td className="text-right">₹{reportData.paymentBreakdown.UPI.toFixed(2)}</td></tr>
            </tbody>
        </table>

        <hr className="border-dashed border-black"/>
        <h2 className="text-center font-bold my-1">TOP ITEMS</h2>
        <hr className="border-dashed border-black"/>
        
        <table className="w-full my-2 text-sm">
            <tbody>
                {reportData.topItems.map(item => (
                    <tr key={item.name}>
                        <td className="text-left">{item.name}</td>
                        <td className="text-right">{item.qty} sold</td>
                    </tr>
                ))}
            </tbody>
        </table>

        <hr className="border-dashed border-black"/>
        <p className="text-center text-xs mt-4">Report Generated: {new Date().toLocaleString()}</p>
    </div>
  );
};


export default async function PrintEodPage({ params }: { params: { date: string } }) {
  const { date } = params;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    notFound();
  }

  const reportData = await getEodReport(date);

  // Auto-trigger print
  const PrintTrigger = () => (
    <script dangerouslySetInnerHTML={{ __html: `
      (function() {
        window.onload = function() {
          setTimeout(function() {
            window.print();
            window.onafterprint = function() {
              window.close();
            }
          }, 200); // Small delay to ensure rendering
        };
      })();
    `}} />
  );
  
  return (
    <html>
      <head>
        <title>EOD Report</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@400;700&display=swap" rel="stylesheet" />
        <style>
            {'@media print { body { -webkit-print-color-adjust: exact; } }'}
        </style>
        <PrintTrigger />
      </head>
      <body>
        <EodPrintReceipt reportData={reportData} />
      </body>
    </html>
  );
}

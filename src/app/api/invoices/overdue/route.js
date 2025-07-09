import { connectMongoDB } from "../../../../lib/mongodb";
import Invoices from "../../../../models/invoice";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";
export async function GET(req) {
  await connectMongoDB();
  const currentUser = await getCurrentUser();
  try {
    const balanceInvoices = await Invoices.find({
      client: currentUser.client,
      paymentType: "balance",
      status: { $in: ["draft", "pending"] },
      dueDate: { $lt: new Date() },
    });
    const depositInvoices = await Invoices.find({
      client: currentUser.client,
      paymentType: "deposit",
      status: { $in: ["draft", "pending"] },
      // 'depositDetails.balanceStatus': { $in: ['draft', 'pending'] },
      "depositDetails.balanceDueDate": { $lt: new Date() },
    });
    const installmentInvoices = await Invoices.find({
      client: currentUser.client,
      paymentType: "installment",
      status: { $in: ["draft", "pending"] },
      "installmentDetails.installments": {
        $elemMatch: {
          // status: { $in: ['draft', 'pending'] },
          dueDate: { $lt: new Date() },
        },
      },
    });

    return NextResponse.json({
      number:
        balanceInvoices.length +
        depositInvoices.length +
        installmentInvoices.length,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

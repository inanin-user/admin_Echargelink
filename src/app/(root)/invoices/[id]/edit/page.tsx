import EditInvoiceComponent from "@/components/invoices/edit/EditInvoiceComponent";
import db from "@/lib/db";
import { redirect } from "next/navigation";
import { InvoiceRow } from "@/mysql_types/invoice";
import { Client } from "@/mysql_types/clients";
import { getCurrentUser } from "@/lib/getCurrentUser";

const objectIdHexRegex = /^[0-9a-f]{24}$/i;

const page = async ({
  params,
}: {
  params: {
    id: string;
  };
}) => {
  // Validate ID
  if (!objectIdHexRegex.test(params.id)) {
    redirect("/invoices");
  }

  // Fetch invoice
  const [invoiceRows] = await db.query(
    "SELECT * FROM invoices WHERE id = ? LIMIT 1",
    [params.id]
  );
  const invoice = /** @type {InvoiceRow | undefined} */ (
    /** @type {InvoiceRow[]} */ (invoiceRows)[0]
  );

  if (!invoice) {
    redirect("/invoices");
  }

  const currentUser = await getCurrentUser();

  // Fetch client based on current user’s client name
  const [clientRows] = await db.query(
    "SELECT * FROM clients WHERE name = ? LIMIT 1",
    [currentUser.client]
  );
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (clientRows)[0]
  );

  return (
    <EditInvoiceComponent
      invoice={invoice}
      useWarehouseInventory={client?.useWarehouseInventory ?? false}
    />
  );
};

export default page;
import QuotationDetailComponent from "@/components/quotations/quotationDetail/QuotationDetailComponent";
import db from "@/lib/db";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { toClient } from "@/lib/mongoCompat";

/** @typedef {import("@/mysql_types/quotations").QuotationRow} QuotationRow */
/** @typedef {import("@/mysql_types/clients").Client} Client */

export const dynamic = "force-dynamic";

const objectIdHexRegex = /^[0-9a-f]{24}$/i;

const page = async ({ params }) => {
  const { quotationId } = params;

  if (typeof quotationId !== "string" || !objectIdHexRegex.test(quotationId)) {
    redirect("/quotations");
  }

  // Fetch quotation
  const [quotationRows] = await db.query(
    "SELECT * FROM quotations WHERE id = ? LIMIT 1",
    [quotationId]
  );
  const quotation = /** @type {QuotationRow | undefined} */ (
    /** @type {QuotationRow[]} */ (quotationRows)[0]
  );

  if (!quotation) {
    redirect("/quotations");
  }

  const currentUser = await getCurrentUser();
  const [clientRows] = await db.query(
    "SELECT * FROM clients WHERE name = ? LIMIT 1",
    [currentUser.client]
  );
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (clientRows)[0]
  );

  return (
    <QuotationDetailComponent
      quotation={toClient(quotation)}
      client={currentUser.client}
      useWarehouseInventory={client?.useWarehouseInventory ?? false}
    />
  );
};

export default page;

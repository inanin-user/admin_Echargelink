import InvoiceDetailComponent from '@/components/invoices/invoiceDetail/InvoiceDetailComponent';
import { getCurrentUser } from '@/lib/getCurrentUser';
import db from '@/lib/db';
import { redirect } from 'next/navigation';
import React from 'react';
import { toClient } from '@/lib/mongoCompat';
import { InvoiceRow } from '@/mysql_types/invoice';

export const dynamic = "force-dynamic";

const objectIdHexRegex = /^[0-9a-f]{24}$/i;

const page = async ({
  params
}: {
  params: {
    id: string
  }
}) => {
  const { id } = params;
  const isValidId = typeof id === "string" && objectIdHexRegex.test(id);
  if (!isValidId) {
    redirect("/invoices");
  }

  const [invoiceRows] = await db.query<InvoiceRow[]>(
    "SELECT * FROM invoices WHERE id = ? LIMIT 1",
    [id]
  );
  const invoice = /** @type {InvoiceRow | undefined} */ (/** @type {InvoiceRow[]} */ (invoiceRows)[0]);

  if (!invoice) {
    redirect("/invoices");
  }

  const currentUser = await getCurrentUser();

  return (
    <InvoiceDetailComponent invoice={toClient(invoice)} client={currentUser.client}/>
  );
};

export default page;
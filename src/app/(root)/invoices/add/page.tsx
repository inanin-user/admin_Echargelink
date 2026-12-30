import AddInvoiceComponent from '@/components/invoices/add/AddInvoiceComponent'
import { getCurrentUser } from '@/lib/getCurrentUser'
import db from '@/lib/db'
import React from 'react'

/** @typedef {import('@/mysql_types/clients').Client} Client */

const page = async () => {
  const currentUser = await getCurrentUser()

  const [rows] = await db.query(
    'SELECT * FROM clients WHERE name = ? LIMIT 1',
    [currentUser.client]
  )
  /** @type {Client | undefined} */
  const client = /** @type {Client[]} */ (rows)[0]

  return (
    <AddInvoiceComponent useWarehouseInventory={client?.useWarehouseInventory ?? false} />
  )
}

export default page

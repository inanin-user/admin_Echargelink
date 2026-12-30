/**
 * @typedef {Object} InvoiceRow
 * @property {string} id
 * @property {string} [quotationNumber]
 * @property {string} invoiceNumber
 * @property {string} client
 * @property {string} title
 * @property {CustomersRow | null} [customerInfo]
 * @property {Array<Record<string, any>>} products
 * @property {number} subtotal
 * @property {number} total
 * @property {string} paymentType
 * @property {string} status
 * @property {Record<string, any> | null} [discount]
 * @property {string} [appendix]
 * @property {Date | string | null} [dueDate]
 * @property {Record<string, any> | null} [depositDetails]
 * @property {Record<string, any> | null} [installmentDetails]
 * @property {Date | string | null} [createdAt]
 */

export {};
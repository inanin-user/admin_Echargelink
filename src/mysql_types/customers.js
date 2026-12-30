/**
 * @typedef {Object} CustomerContact
 * @property {string} [name]
 * @property {string} [phoneNumber]
 */

/**
 * @typedef {Object} BilingualText
 * @property {string} [english]
 * @property {string} [chinese]
 */

/**
 * @typedef {Object} CustomersRow
 * @property {string} [_id]
 * @property {string} email
 * @property {BilingualText | string} name
 * @property {string} [phoneNumber]
 * @property {BilingualText | string} [address]
 * @property {string} [client]
 * @property {CustomerContact[]} [additionalContact]
 * @property {string} [customerImage]
 * @property {string | Date} [createdAt]
 * @property {string | Date} [updatedAt]
 */

/**
 * @typedef {Object} CustomersPayload
 * @property {string} email
 * @property {BilingualText} name
 * @property {string} [phoneNumber]
 * @property {BilingualText | string} [address]
 * @property {string} [client]
 * @property {CustomerContact[]} [additionalContact]
 * @property {string} [customerImage]
 */

export {};
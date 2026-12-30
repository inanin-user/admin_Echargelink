/**
 * @typedef {Object} Product
 * @property {string} id
 * @property {boolean} showInStore
 * @property {number|null} storeDisplayOrder
 * @property {number|null} sortOrder
 * @property {string[]} images
 * @property {string} title
 * @property {string} [chineseTitle]
 * @property {string} [chineseDescription]
 * @property {string} description
 * @property {Object[]} additionalInfo
 * @property {number} price
 * @property {boolean} onSale
 * @property {number} onSalePrice
 * @property {number} costOfGood
 * @property {Object[]} productOptions
 * @property {Variant[]} productVariants
 * @property {boolean} manageVariants
 * @property {boolean} variantTrackInventory
 * @property {boolean} inStock
 * @property {number} inventory
 * @property {boolean} trackInventory
 * @property {string} sku
 * @property {WarehouseInventory[]} warehouseInventory
 * @property {number} purchasedQuantity
 * @property {string} client
 * @property {SerialKey[]} serialKeys
 * @property {boolean} requiresSerialKeys
 */

/**
 * @typedef {Object} Variant
 * @property {string} id
 * @property {string[]} variantOptions
 * @property {number} price
 * @property {boolean} inStock
 * @property {number} inventory
 * @property {boolean} visibility
 * @property {number} cost
 * @property {string} sku
 * @property {WarehouseInventory[]} warehouseInventory
 */

/**
 * @typedef {Object} WarehouseInventory
 * @property {string} warehouseCode
 * @property {number} inventory
 * @property {boolean} inStock
 */

/**
 * @typedef {Object} SerialKey
 * @property {string} key
 * @property {boolean} isAssigned
 * @property {Date|null} assignedAt
 * @property {string|null} assignedTo
 */

export {};

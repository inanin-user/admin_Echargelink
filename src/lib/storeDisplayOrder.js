import Product from "../models/products";

export function normalizeStoreDisplayOrder(value) {
  if (value === null || value === undefined || value === "" || value === "none") {
    return null;
  }

  const order = Number(value);
  if (!Number.isInteger(order) || order < 1 || order > 5) {
    return null;
  }

  return order;
}

export async function assignStoreDisplayOrder(client, productId, order) {
  if (!order) {
    return;
  }

  const query = {
    client,
    storeDisplayOrder: order,
  };

  if (productId) {
    query._id = { $ne: productId };
  }

  await Product.updateMany(query, { $set: { storeDisplayOrder: null } });
}

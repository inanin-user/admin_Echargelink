import db from "@/lib/db"
import { NextResponse } from "next/server"
import { getCurrentUser } from "../../../lib/getCurrentUser"

export async function GET() {
  try {
    // const currentUser = await getCurrentUser();

    const [rows] = await db.query(`SELECT * FROM delivery_notes ORDER BY created_at DESC`)
    const deliveryNotes = rows
    return NextResponse.json(
      { message: "Fetched Delivery Notes", deliveryNotes },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Delivery Notes", error },
      { status: 500 }
    );
  }
}
export async function POST(req) {
  try {
    const data = await req.json();
    console.log(data);
    const { products } = data;
    const currentUser = await getCurrentUser();
    const useWarehouseInventory = false;

    for (const product of products) {
      if (product.itemType !== "product") {
        continue;
      }

      // Handle serial keys if product requires them
      if (product.requiresSerialKeys && product.serialKey) {
        const serialKeyId = product.serialKey._id;
        await db.query(
          `UPDATE products SET 
            serial_keys = JSON_REMOVE(serial_keys, CONCAT('$[?].isAssigned', ?))
          WHERE id = ? AND JSON_CONTAINS(serial_keys, JSON_OBJECT('key', ?), '$')`,
          [serialKeyId, ".", product.id, product.serialKey.key]
        );
      }

      if (product.manageVariants) {
        const [variantRows] = await db.query(
          `SELECT * FROM product_variants WHERE id = ?`,
          [product.id]
        );
        if (variantRows.length === 0) {
          return NextResponse.json({ message: "Product not found" }, { status: 404 });
        }
        const variant = variantRows[0];

        // Check if purchased_quantity exists
        const [productRows] = await db.query(
          `SELECT purchased_quantity FROM products WHERE id = ?`,
          [product.productId]
        );
        const productInDB = productRows[0];
        if (productInDB && productInDB.purchased_quantity !== null) {
          await db.query(
            `UPDATE products SET purchased_quantity = purchased_quantity + ? WHERE id = ?`,
            [product.quantity, product.productId]
          );
        } else {
          await db.query(
            `UPDATE products SET purchased_quantity = ? WHERE id = ?`,
            [product.quantity, product.productId]
          );
        }

        if (product.variantTrackInventory) {
          if (useWarehouseInventory) {
            // Verify all warehouse quantities are valid
            const invalidWarehouse = product.warehouseQuantity.find((wh) => {
              const warehouseStock = variant.warehouse_inventory.find(
                (w) => w.warehouse_code === wh.warehouseCode
              );
              return !warehouseStock || warehouseStock.inventory < wh.quantity;
            });

            if (invalidWarehouse) {
              return NextResponse.json(
                {
                  message: `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode} for variant ${variant.title}`,
                },
                { status: 400 }
              );
            }

            // Update all warehouse inventories for the variant
            for (const wh of product.warehouseQuantity) {
              if (wh.quantity > 0) {
                await db.query(
                  `UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE variant_id = ? AND warehouse_code = ?`,
                  [wh.quantity, product.id, wh.warehouseCode]
                );
              }
            }
          }
        } else {
          // Check if there's enough inventory on the variant
          if (variant.inventory >= product.quantity) {
            await db.query(
              `UPDATE product_variants SET inventory = inventory - ? WHERE id = ?`,
              [product.quantity, product.id]
            );
          } else {
            return NextResponse.json({ message: "Insufficient inventory" }, { status: 400 });
          }
        }
      } else {
        const [productRows] = await db.query(
          `SELECT * FROM products WHERE id = ?`,
          [product.id]
        );
        const productRow = productRows[0];

        if (!productRow) {
          return NextResponse.json({ message: "Product not found" }, { status: 404 });
        }

        // Check if purchased_quantity exists
        if (productRow.purchased_quantity !== null && productRow.purchased_quantity !== undefined) {
          await db.query(
            `UPDATE products SET purchased_quantity = purchased_quantity + ? WHERE id = ?`,
            [product.quantity, product.productId]
          );
        } else {
          await db.query(
            `UPDATE products SET purchased_quantity = ? WHERE id = ?`,
            [product.quantity, product.productId]
          );
        }

        if (product.trackInventory) {
          if (useWarehouseInventory) {
            // Verify all warehouse quantities are valid
            const invalidWarehouse = product.warehouseQuantity.find((wh) => {
              const warehouseStock = productRow.warehouseInventory.find(
                (w) => w.warehouseCode === wh.warehouseCode
              );
              return !warehouseStock || warehouseStock.inventory < wh.quantity;
            });

            if (invalidWarehouse) {
              return NextResponse.json(
                {
                  message: `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode}`,
                },
                { status: 400 }
              );
            }

            // Update all warehouse inventories
            for (const wh of product.warehouseQuantity) {
              if (wh.quantity > 0) {
                await db.query(
                  `UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE variant_id = ? AND warehouse_code = ?`,
                  [wh.quantity, product.id, wh.warehouseCode]
                );
              }
            }
          } else if (productRow.inventory >= product.quantity) {
            await db.query(
              `UPDATE products SET inventory = inventory - ? WHERE id = ?`,
              [product.quantity, product.id]
            );
          } else {
            return NextResponse.json({ message: "Insufficient inventory" }, { status: 400 });
          }
        }
      }
    }

    const [rows] = await db.query(
      `SELECT MAX(delivery_number) AS maxDeliveryNumber FROM delivery_notes`
    );
    const deliveryNumber = (rows[0].maxDeliveryNumber || 10000) + 1;

    const [result] = await db.query(
      `INSERT INTO delivery_notes (customer_email, customer_name, customer_phone, customer_address_english, customer_address_chinese, delivery_number, products, tax, delivery_name, delivery_rate, discount_value, discount_reason, total, appendix) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.customerInfo.email,
        data.customerInfo.name.english,
        data.customerInfo.phoneNumber,
        data.customerInfo.address.english,
        data.customerInfo.address.chinese,
        deliveryNumber,
        JSON.stringify(data.products),
        data.tax,
        data.delivery.name,
        data.delivery.rate,
        data.discount.value,
        data.discount.reason,
        data.total,
        data.appendix,
      ]
    );

    await db.query(
      `INSERT INTO logs (username, page, title) VALUES (?, ?, ?)`,
      [currentUser.username, "Delivery Notes", `Delivery Note #${deliveryNumber} is created`]
    );

    return NextResponse.json(
      {
        message: "Delivery Note created",
        id: result.insertId,
        deliveryNumber: deliveryNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating delivery note", error);
    return NextResponse.json(
      { message: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}function parseProductsJson(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export async function PATCH(req) {
  try {
    const {
      deliveryId,
      customerInfo,
      products: editProducts,
      discount,
      delivery,
      total,
      appendix,
    } = await req.json();

    const [deliveryNoteRows] = await db.query(
      `SELECT * FROM delivery_notes WHERE id = ?`,
      [deliveryId]
    );
    const deliveryNoteRow = deliveryNoteRows[0];
    if (!deliveryNoteRow) {
      return NextResponse.json(
        { message: "Delivery note not found" },
        { status: 404 }
      );
    }

    if (!Array.isArray(editProducts) || editProducts.length === 0) {
      return NextResponse.json(
        { message: "No products to edit" },
        { status: 400 }
      );
    }

    const currentUser = await getCurrentUser();
    const useWarehouseInventory = false;
    const deliveryNoteProducts = parseProductsJson(deliveryNoteRow.products);

    for (const product of editProducts) {
      const {
        updateInventory,
        addDuringEdit,
        quantity,
        id,
        price,
        manageVariants,
        trackInventory,
        variantTrackInventory,
        warehouseQuantity = [],
        requiresSerialKeys,
        serialKey,
      } = product;

      if (quantity < 0) {
        return NextResponse.json(
          { message: "Quantity cannot be negative" },
          { status: 400 }
        );
      }

      // Handle serial keys if this is a new product being added with a serial key
      if (addDuringEdit && requiresSerialKeys && serialKey) {
        await db.query(
          `UPDATE products SET is_assigned = 1 WHERE id = ? AND serial_keys.id = ?`,
          [id, serialKey.id]
        );
      }

      // If product is being added during edit
      if (addDuringEdit) {
        if (manageVariants) {
          const [variantRows] = await db.query(
            `SELECT * FROM product_variants WHERE id = ?`,
            [id]
          );
          const variant = variantRows[0];
          if (!variant) {
            return NextResponse.json(
              { message: "Product variant not found" },
              { status: 404 }
            );
          }

          if (useWarehouseInventory && variantTrackInventory && updateInventory) {
            for (const newWh of warehouseQuantity) {
              const [whRows] = await db.query(
                `SELECT inventory FROM product_warehouse_inventory WHERE variant_id = ? AND warehouse_code = ?`,
                [id, newWh.warehouseCode]
              );
              const whInv = whRows[0]?.inventory ?? 0;

              if (whInv < newWh.quantity) {
                return NextResponse.json(
                  {
                    message: `Insufficient inventory in warehouse ${newWh.warehouseCode}. Available: ${whInv}`,
                  },
                  { status: 400 }
                );
              }

              await db.query(
                `UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE variant_id = ? AND warehouse_code = ?`,
                [newWh.quantity, id, newWh.warehouseCode]
              );
            }
          } else if (trackInventory && updateInventory) {
            const variantInv = variant.inventory ?? 0;
            if (variantInv >= quantity) {
              await db.query(
                `UPDATE product_variants SET inventory = inventory - ? WHERE id = ?`,
                [quantity, id]
              );
            } else {
              return NextResponse.json(
                {
                  message: `Insufficient inventory. Available: ${variantInv}, Requested: ${quantity}`,
                },
                { status: 400 }
              );
            }
          }
        } else {
          const [productRows] = await db.query(
            `SELECT * FROM products WHERE id = ?`,
            [id]
          );
          const productRow = productRows[0];
          if (!productRow) {
            return NextResponse.json(
              { message: "Product not found" },
              { status: 404 }
            );
          }

          if (useWarehouseInventory && updateInventory) {
            for (const newWh of warehouseQuantity) {
              const [whRows] = await db.query(
                `SELECT inventory FROM product_warehouse_inventory WHERE product_id = ? AND warehouse_code = ?`,
                [id, newWh.warehouseCode]
              );
              const whInv = whRows[0]?.inventory ?? 0;

              if (newWh.quantity > whInv) {
                return NextResponse.json(
                  {
                    message: `Insufficient inventory in warehouse ${newWh.warehouseCode}. Available: ${whInv}`,
                  },
                  { status: 400 }
                );
              }

              await db.query(
                `UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE product_id = ? AND warehouse_code = ?`,
                [newWh.quantity, id, newWh.warehouseCode]
              );
            }
          } else if (trackInventory && updateInventory) {
            const productInv = productRow.inventory ?? 0;
            if (productInv >= quantity) {
              await db.query(
                `UPDATE products SET inventory = inventory - ? WHERE id = ?`,
                [quantity, id]
              );
            } else {
              return NextResponse.json(
                {
                  message: `Insufficient inventory. Available: ${productInv}, Requested: ${quantity}`,
                },
                { status: 400 }
              );
            }
          }
        }

        const addedQty = useWarehouseInventory
          ? warehouseQuantity.reduce((acc, wh) => acc + (wh.quantity || 0), 0)
          : quantity;

        if (addedQty > 0) {
          deliveryNoteProducts.push({ ...product });
        }
      }

      const deliveryNoteProduct = deliveryNoteProducts.find((p) => p.id === id);
      if (!deliveryNoteProduct) continue;

      // Skip quantity updates for products with serial keys
      if (deliveryNoteProduct.requiresSerialKeys && deliveryNoteProduct.serialKey) {
        continue;
      }

      const originalQuantity = deliveryNoteProduct.quantity ?? 0;
      const quantityDifference = quantity - originalQuantity;

      deliveryNoteProduct.quantity = quantity;
      deliveryNoteProduct.price = price;

      const totalQuantity = useWarehouseInventory
        ? warehouseQuantity.reduce((acc, wh) => acc + (wh.quantity || 0), 0)
        : quantity;

      if (totalQuantity === 0) {
        const idx = deliveryNoteProducts.findIndex((p) => p.id === id);
        if (idx !== -1) deliveryNoteProducts.splice(idx, 1);
      }

      // Update inventory deltas for existing items
      if (manageVariants) {
        const [variantRows] = await db.query(
          `SELECT * FROM product_variants WHERE id = ?`,
          [id]
        );
        const variant = variantRows[0];
        if (!variant) continue;

        if (useWarehouseInventory) {
          const originalWarehouseQty = deliveryNoteProduct.warehouseQuantity || [];

          if (updateInventory) {
            for (const newWh of warehouseQuantity) {
              const originalWh = originalWarehouseQty.find(
                (w) => w.warehouseCode === newWh.warehouseCode
              );
              const originalQty = originalWh ? originalWh.quantity : 0;
              const quantityDiff = newWh.quantity - originalQty;

              if (quantityDiff !== 0) {
                const [whRows] = await db.query(
                  `SELECT inventory FROM product_warehouse_inventory WHERE product_id = (SELECT product_id FROM product_variants WHERE id = ?) AND warehouse_code = ?`,
                  [id, newWh.warehouseCode]
                );
                const currentInventory = whRows[0]?.inventory ?? 0;

                if (quantityDiff > 0 && currentInventory < quantityDiff) {
                  return NextResponse.json(
                    {
                      message: `Insufficient inventory in warehouse ${newWh.warehouseCode}. Available: ${currentInventory}, Additional requested: ${quantityDiff}`,
                    },
                    { status: 400 }
                  );
                }

                await db.query(
                  `UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE product_id = (SELECT product_id FROM product_variants WHERE id = ?) AND warehouse_code = ?`,
                  [quantityDiff, id, newWh.warehouseCode]
                );
              }
            }
          }

          deliveryNoteProduct.warehouseQuantity = warehouseQuantity;
        } else if (updateInventory) {
          const variantInventory = variant.inventory ?? 0;
          if (quantityDifference > 0 && variantInventory < quantityDifference) {
            return NextResponse.json(
              {
                message: `Insufficient inventory. Available: ${variantInventory}, Requested: ${quantityDifference}`,
              },
              { status: 400 }
            );
          }

          await db.query(
            `UPDATE product_variants SET inventory = inventory - ? WHERE id = ?`,
            [quantityDifference, id]
          );
        }
      } else {
        const [productRows] = await db.query(
          `SELECT * FROM products WHERE id = ?`,
          [id]
        );
        const productRow = productRows[0];
        if (!productRow) continue;

        if (useWarehouseInventory) {
          const originalWarehouseQty = deliveryNoteProduct.warehouseQuantity || [];

          if (updateInventory) {
            for (const newWh of warehouseQuantity) {
              const originalWh = originalWarehouseQty.find(
                (w) => w.warehouseCode === newWh.warehouseCode
              );
              const originalQty = originalWh ? originalWh.quantity : 0;
              const quantityDiff = newWh.quantity - originalQty;

              if (quantityDiff !== 0) {
                const [whRows] = await db.query(
                  `SELECT inventory FROM product_warehouse_inventory WHERE product_id = ? AND warehouse_code = ?`,
                  [id, newWh.warehouseCode]
                );
                const currentInventory = whRows[0]?.inventory ?? 0;

                if (quantityDiff > 0 && currentInventory < quantityDiff) {
                  return NextResponse.json(
                    {
                      message: `Insufficient inventory in warehouse ${newWh.warehouseCode}. Available: ${currentInventory}, Additional requested: ${quantityDiff}`,
                    },
                    { status: 400 }
                  );
                }

                await db.query(
                  `UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE product_id = ? AND warehouse_code = ?`,
                  [quantityDiff, id, newWh.warehouseCode]
                );
              }
            }
          }

          deliveryNoteProduct.warehouseQuantity = warehouseQuantity;
        } else if (updateInventory) {
          const productInventory = productRow.inventory ?? 0;
          if (quantityDifference > 0 && productInventory < quantityDifference) {
            return NextResponse.json(
              {
                message: `Insufficient inventory. Available: ${productInventory}, Requested: ${quantityDifference}`,
              },
              { status: 400 }
            );
          }

          await db.query(
            `UPDATE products SET inventory = inventory - ? WHERE id = ?`,
            [quantityDifference, id]
          );
        }
      }
    }

    const updateFields = {
      customerInfo: JSON.stringify(customerInfo),
      discount: JSON.stringify(discount),
      delivery: JSON.stringify(delivery),
      total,
      appendix,
      products: JSON.stringify(editProducts),
    };

    const setClause = Object.keys(updateFields)
      .map((key) => `${key} = ?`)
      .join(", ");
    const values = Object.values(updateFields);
    values.push(deliveryId);

    const [updateResult] = await db.query(
      `UPDATE delivery_notes SET ${setClause} WHERE id = ?`,
      values
    );

    if (!updateResult || updateResult.affectedRows === 0) {
      return NextResponse.json(
        { message: "Delivery note not found" },
        { status: 404 }
      );
    }

    await db.query(
      `INSERT INTO logs (username, page, title, description, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())`,
      [
        currentUser.username,
        "Delivery Notes",
        `Delivery Note #${deliveryId} is edited`,
        null,
      ]
    );

    return NextResponse.json(
      { message: "Delivery Note updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Error updating delivery note", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    const [deleteResult] = await db.query(
      `DELETE FROM delivery_notes WHERE id IN (${ids.map(() => "?").join(", ")})`,
      ids
    );

    if (deleteResult.affectedRows === 0) {
      return NextResponse.json(
        { message: "No delivery note found to delete" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: `${deleteResult.affectedRows} delivery note(s) deleted successfully`,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error deleting delivery notes:", err);
    return NextResponse.json(
      { error: "An error occurred while deleting delivery notes" },
      { status: 500 }
    );
  }
}
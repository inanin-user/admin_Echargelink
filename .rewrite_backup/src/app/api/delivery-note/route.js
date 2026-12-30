import DeliveryNote from "../../../models/deliveryNote";
import Product from "../../../models/products";
import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";
import Client from "../../../models/client";
import Log from "../../../models/Log";

export async function GET() {
  try {
    // const currentUser = await getCurrentUser();

    await connectMongoDB();
    const deliveryNotes = await DeliveryNote.find({
      // client: currentUser.client,
    }).sort({
      createdAt: -1,
    });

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
    await connectMongoDB();
    const currentUser = await getCurrentUser();
    // const client = await Client.findOne({ name: currentUser.client });
    const useWarehouseInventory = false;

    for (const product of products) {
      if (product.itemType !== "product") {
        continue;
      }

      // Handle serial keys if product requires them
      if (product.requiresSerialKeys && product.serialKey) {
        // Mark the serial key as assigned
        const serialKeyId = product.serialKey._id;
        await Product.updateOne(
          { _id: product.id, "serialKeys._id": serialKeyId },
          { $set: { "serialKeys.$.isAssigned": true } }
        );
      }

      if (product.manageVariants) {
        const productInDB = await Product.findOne({
          "productVariants.id": product.id,
        });

        if (!productInDB) {
          return NextResponse.json(404, "Product not found");
        }
        const variant = productInDB.productVariants.find(
          (variant) => variant.id === product.id
        );

        // Check if purchasedQuantity exists
        if (productInDB.purchasedQuantity !== undefined) {
          await Product.updateOne(
            { "productVariants.id": product.productId },
            { $inc: { purchasedQuantity: product.quantity } }
          );
        } else {
          await Product.updateOne(
            { "productVariants.id": product.productId },
            { $set: { purchasedQuantity: product.quantity } }
          );
        }

        if (product.variantTrackInventory) {
          if (useWarehouseInventory) {
            // Verify all warehouse quantities are valid
            const invalidWarehouse = product.warehouseQuantity.find((wh) => {
              const warehouseStock = variant.warehouseInventory.find(
                (w) => w.warehouseCode === wh.warehouseCode
              );
              return !warehouseStock || warehouseStock.inventory < wh.quantity;
            });

            if (invalidWarehouse) {
              return NextResponse.json({
                message: `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode} for variant ${variant.title}`,
                status: 400,
              });
            }

            // Update all warehouse inventories for the variant
            for (const wh of product.warehouseQuantity) {
              if (wh.quantity > 0) {
                await Product.updateOne(
                  {
                    "productVariants.id": product.id,
                  },
                  {
                    $inc: {
                      "productVariants.$[variant].warehouseInventory.$[warehouse].inventory":
                        -wh.quantity,
                    },
                  },
                  {
                    arrayFilters: [
                      { "variant.id": product.id },
                      { "warehouse.warehouseCode": wh.warehouseCode },
                    ],
                  }
                );
              }
            }
          } else {
            // Check if there's enough inventory
            if (variant.inventory >= product.quantity) {
              // Update inventory directly in the database
              await Product.updateOne(
                { "productVariants.id": product.id },
                { $inc: { "productVariants.$.inventory": -product.quantity } }
              );
            } else {
              return NextResponse.json(400, "Insufficient inventory");
            }
          }
        }
      } else {
        const productInDB = await Product.findById(product.id);

        if (!productInDB) {
          return NextResponse.json(404, "Product not found");
        }

        // Check if purchasedQuantity exists
        if (productInDB.purchasedQuantity !== undefined) {
          await Product.updateOne(
            { _id: product.productId },
            { $inc: { purchasedQuantity: product.quantity } }
          );
        } else {
          await Product.updateOne(
            { _id: product.productId },
            { $set: { purchasedQuantity: product.quantity } }
          );
        }

        if (product.trackInventory) {
          if (useWarehouseInventory) {
            // Verify all warehouse quantities are valid
            const invalidWarehouse = product.warehouseQuantity.find((wh) => {
              const warehouseStock = productInDB.warehouseInventory.find(
                (w) => w.warehouseCode === wh.warehouseCode
              );
              return !warehouseStock || warehouseStock.inventory < wh.quantity;
            });

            if (invalidWarehouse) {
              return NextResponse.json(
                400,
                `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode}`
              );
            }

            // Update all warehouse inventories
            for (const wh of product.warehouseQuantity) {
              if (wh.quantity > 0) {
                await Product.updateOne(
                  {
                    _id: product.id,
                    "warehouseInventory.warehouseCode": wh.warehouseCode,
                  },
                  {
                    $inc: {
                      "warehouseInventory.$.inventory": -wh.quantity,
                    },
                  }
                );
              }
            }
          } else {
            if (productInDB.inventory >= product.quantity) {
              await Product.updateOne(
                { _id: product.id },
                { $inc: { inventory: -product.quantity } }
              );
            } else {
              return NextResponse.json(400, "Insufficient inventory");
            }
          }
        }
      }
    }

    const highestDeliveryNote = await DeliveryNote.aggregate([
      { $group: { _id: null, maxDeliveryNumber: { $max: "$deliveryNumber" } } },
    ]);

    const deliveryNumber =
      (highestDeliveryNote.length > 0
        ? highestDeliveryNote[0].maxDeliveryNumber
        : 10000) + 1;

    const newDeliveryNote = await DeliveryNote.create({
      ...data,
      deliveryNumber,
    });

    await Log.create({
      title: `Delivery Note #${deliveryNumber} is created`,
      page: "Delivery Notes",
      username: currentUser.username,
    });

    return NextResponse.json(
      {
        message: "Delivery Note created",
        id: newDeliveryNote._id,
        deliveryNumber: newDeliveryNote.deliveryNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating delivery note:", error);
    return NextResponse.json(
      { message: error.message, stack: error.stack },
      { status: 500 }
    );
  }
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

    await connectMongoDB();
    const deliveryNote = await DeliveryNote.findById(deliveryId);
    if (!deliveryNote) {
      return NextResponse.json(
        { message: "Delivery note not found" },
        { status: 404 }
      );
    }

    if (editProducts.length === 0) {
      return NextResponse.json(
        { message: "No products to edit" },
        { status: 400 }
      );
    }

    const currentUser = await getCurrentUser();
    // const client = await Client.findOne({ name: currentUser.client });
    const useWarehouseInventory = false

    // Handle serial keys for products that might be added during edit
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
        warehouseQuantity,
        requiresSerialKeys,
        serialKey,
      } = product;

      // Handle serial keys if this is a new product being added with a serial key
      if (addDuringEdit && requiresSerialKeys && serialKey) {
        // Mark the serial key as assigned
        await Product.updateOne(
          { _id: id, "serialKeys._id": serialKey._id },
          { $set: { "serialKeys.$.isAssigned": true } }
        );
      }

      if (quantity < 0) {
        return NextResponse.json(
          { message: "Quantity cannot be negative" },
          { status: 400 }
        );
      }

      // If product is being added during edit
      if (addDuringEdit) {
        if (manageVariants) {
          const productInDB = await Product.findOne({
            "productVariants.id": id,
          });
          if (!productInDB) {
            return NextResponse.json(
              { message: "Product variant not found" },
              { status: 404 }
            );
          }

          const variant = productInDB.productVariants.find((v) => v.id === id);
          if (!variant) continue;

          if (
            useWarehouseInventory &&
            variantTrackInventory &&
            updateInventory
          ) {
            for (const newWh of warehouseQuantity) {
              const warehouseStock = variant.warehouseInventory.find(
                (w) => w.warehouseCode === newWh.warehouseCode
              );
              // Check if enough inventory
              if (warehouseStock.inventory < newWh.quantity) {
                return NextResponse.json(
                  {
                    message: `Insufficient inventory in warehouse ${newWh.warehouseCode}. Available: ${
                      warehouseStock?.inventory || 0
                    }`,
                  },
                  { status: 400 }
                );
              }

              // Update warehouse inventory for the variant
              await Product.updateOne(
                {
                  "productVariants.id": id,
                },
                {
                  $inc: {
                    "productVariants.$[variant].warehouseInventory.$[warehouse].inventory":
                      -newWh.quantity,
                  },
                },
                {
                  arrayFilters: [
                    { "variant.id": id },
                    { "warehouse.warehouseCode": newWh.warehouseCode },
                  ],
                }
              );
            }
          } else if (trackInventory && updateInventory) {
            if (variant.inventory > quantity) {
              await Product.updateOne(
                { "productVariants.id": id },
                { $inc: { "productVariants.$.inventory": -quantity } }
              );
            } else {
              return NextResponse.json(
                {
                  message: `Insufficient inventory. Available: ${variant.inventory}, Requested: ${quantity}`,
                },
                { status: 400 }
              );
            }
          }
        } else {
          const productInDB = await Product.findById(id);
          if (!productInDB) {
            return NextResponse.json(
              { message: "Product not found" },
              { status: 404 }
            );
          }

          if (useWarehouseInventory && updateInventory) {
            for (const newWh of warehouseQuantity) {
              const warehouseStock = productInDB.warehouseInventory.find(
                (w) => w.warehouseCode === newWh.warehouseCode
              );

              if (newWh.quantity > warehouseStock.inventory) {
                return NextResponse.json(
                  {
                    message: `Insufficient inventory in warehouse ${newWh.warehouseCode}. Available: ${
                      warehouseStock?.inventory || 0
                    }`,
                  },
                  { status: 400 }
                );
              }

              await Product.updateOne(
                { _id: id },
                {
                  $inc: {
                    "warehouseInventory.$[warehouse].inventory":
                      -newWh.quantity,
                  },
                },
                {
                  arrayFilters: [
                    { "warehouse.warehouseCode": newWh.warehouseCode },
                  ],
                }
              );
            }

            // deliveryNoteProduct.selectedWarehouse = product.selectedWarehouse;
          } else if (updateInventory) {
            if (productInDB.inventory >= quantity) {
              await Product.updateOne(
                { _id: id },
                { $inc: { inventory: -quantity } }
              );
            } else {
              return NextResponse.json(
                {
                  message: `Insufficient inventory. Available: ${productInDB.inventory}, Requested: ${quantity}`,
                },
                { status: 400 }
              );
            }
          }
        }

        if (
          warehouseQuantity.reduce(
            (acc, warehouse) => acc + warehouse.quantity,
            0
          ) > 0
        ) {
          deliveryNote.products.push({ ...product });
        }
      }

      const deliveryNoteProduct = deliveryNote.products.find(
        (p) => p.id === id
      );
      if (!deliveryNoteProduct) continue;

      // Check if this product has a serial key - if so, don't allow quantity changes
      if (deliveryNoteProduct.requiresSerialKeys && deliveryNoteProduct.serialKey) {
        // Skip quantity updates for products with serial keys
        continue;
      }

      const originalQuantity = deliveryNoteProduct.quantity;
      const quantityDifference = quantity - originalQuantity;

      deliveryNoteProduct.quantity = quantity;
      deliveryNoteProduct.price = price;

      // Remove product if quantity is 0
      const totalQuantity = useWarehouseInventory
        ? warehouseQuantity.reduce(
            (acc, warehouse) => acc + warehouse.quantity,
            0
          )
        : quantity;

      if (totalQuantity === 0) {
        deliveryNote.products = deliveryNote.products.filter(
          (p) => p.id !== id
        );
      }

      // Update inventory if requested
      if (manageVariants) {
        const productInDB = await Product.findOne({
          "productVariants.id": id,
        });
        if (!productInDB) continue;

        const variant = productInDB.productVariants.find((v) => v.id === id);
        if (!variant) continue;

        if (useWarehouseInventory) {
          const originalWarehouseQty =
            deliveryNoteProduct.warehouseQuantity || [];

          if (updateInventory) {
            // For each warehouse in the new quantities, verify and update inventory
            for (const newWh of warehouseQuantity) {
              // Find original quantity for this warehouse
              const originalWh = originalWarehouseQty.find(
                (w) => w.warehouseCode === newWh.warehouseCode
              );
              const originalQty = originalWh ? originalWh.quantity : 0;
              const quantityDiff = newWh.quantity - originalQty;

              if (quantityDiff !== 0) {
                // Find warehouse stock in the variant
                const warehouseStock = variant.warehouseInventory.find(
                  (w) => w.warehouseCode === newWh.warehouseCode
                );

                // Check if enough inventory for increase
                if (
                  quantityDiff > 0 &&
                  (!warehouseStock || warehouseStock.inventory < quantityDiff)
                ) {
                  return NextResponse.json(
                    {
                      message: `Insufficient inventory in warehouse ${newWh.warehouseCode}. Available: ${
                        warehouseStock?.inventory || 0
                      }, Additional requested: ${quantityDiff}`,
                    },
                    { status: 400 }
                  );
                }

                // Update warehouse inventory for the variant
                await Product.updateOne(
                  {
                    "productVariants.id": id,
                  },
                  {
                    $inc: {
                      "productVariants.$[variant].warehouseInventory.$[warehouse].inventory":
                        -quantityDiff,
                    },
                  },
                  {
                    arrayFilters: [
                      { "variant.id": id },
                      { "warehouse.warehouseCode": newWh.warehouseCode },
                    ],
                  }
                );
              }
            }
          }

          deliveryNoteProduct.warehouseQuantity = warehouseQuantity;
        } else if (updateInventory) {
          // Simple inventory update for variants without warehouse
          if (
            quantityDifference > 0 &&
            variant.inventory < quantityDifference
          ) {
            return NextResponse.json(
              {
                message: `Insufficient inventory. Available: ${variant.inventory}, Requested: ${quantityDifference}`,
              },
              { status: 400 }
            );
          }

          await Product.updateOne(
            { "productVariants.id": id },
            { $inc: { "productVariants.$.inventory": -quantityDifference } }
          );
        }
      } else {
        // Handle standalone products
        const productInDB = await Product.findById(id);
        if (!productInDB) continue;

        if (useWarehouseInventory) {
          const originalWarehouseQty =
            deliveryNoteProduct.warehouseQuantity || [];

          if (updateInventory) {
            // For each warehouse in the new quantities, verify and update inventory
            for (const newWh of warehouseQuantity) {
              // Find original quantity for this warehouse
              const originalWh = originalWarehouseQty.find(
                (w) => w.warehouseCode === newWh.warehouseCode
              );
              const originalQty = originalWh ? originalWh.quantity : 0;
              const quantityDiff = newWh.quantity - originalQty;

              if (quantityDiff !== 0) {
                // Find warehouse stock
                const warehouseStock = productInDB.warehouseInventory.find(
                  (w) => w.warehouseCode === newWh.warehouseCode
                );

                // Check if enough inventory for increase
                if (
                  quantityDiff > 0 &&
                  (!warehouseStock || warehouseStock.inventory < quantityDiff)
                ) {
                  return NextResponse.json(
                    {
                      message: `Insufficient inventory in warehouse ${newWh.warehouseCode}. Available: ${
                        warehouseStock?.inventory || 0
                      }, Additional requested: ${quantityDiff}`,
                    },
                    { status: 400 }
                  );
                }

                // Update warehouse inventory
                await Product.updateOne(
                  {
                    _id: id,
                    "warehouseInventory.warehouseCode": newWh.warehouseCode,
                  },
                  {
                    $inc: {
                      "warehouseInventory.$.inventory": -quantityDiff,
                    },
                  }
                );
              }
            }
          }

          deliveryNoteProduct.warehouseQuantity = warehouseQuantity;
        } else if (updateInventory) {
          // Simple inventory update for products without warehouse
          if (
            quantityDifference > 0 &&
            productInDB.inventory < quantityDifference
          ) {
            return NextResponse.json(
              {
                message: `Insufficient inventory. Available: ${productInDB.inventory}, Requested: ${quantityDifference}`,
              },
              { status: 400 }
            );
          }

          await Product.updateOne(
            { _id: id },
            { $inc: { inventory: -quantityDifference } }
          );
        }
      }
    }

    deliveryNote.total = total;
    deliveryNote.markModified("products");

    await deliveryNote.save();

    // After products are handled, update the delivery note
    const updatedDeliveryNote = await DeliveryNote.findByIdAndUpdate(
      deliveryId,
      {
        $set: {
          customerInfo,
          discount,
          delivery,
          total,
          appendix,
          products: editProducts, // Assuming products were validated and processed
        },
      },
      { new: true } // This option returns the updated document
    );

    if (!updatedDeliveryNote) {
      return NextResponse.json(
        { message: "Delivery note not found" },
        { status: 404 }
      );
    }

    await Log.create({
      title: `Delivery Note #${updatedDeliveryNote.deliveryNumber} is edited`,
      page: "Delivery Notes",
      username: currentUser.username,
      // client: currentUser.client,
    });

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
    await connectMongoDB();
    const { ids } = await req.json();

    const deleteDeliveryNote = await DeliveryNote.deleteMany({
      _id: { $in: ids },
    });

    if (deleteDeliveryNote.deletedCount === 0) {
      return NextResponse.json(
        { message: "No delivery note found to delete" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: `${deleteDeliveryNote.deletedCount} delivery note(s) deleted successfully`,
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

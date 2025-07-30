import Orders from "../../../models/orders";
import Product from "@/models/products";
import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";
import Log from "../../../models/Log";

export async function GET() {
  try {
    await connectMongoDB();
    const orders = await Orders.find({ client: "Alalba" }).sort({
      createdAt: -1,
    });

    return NextResponse.json(
      { message: "Fetched Orders", orders },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Orders", error },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const data = await req.json();
    const { products } = data;
    await connectMongoDB();
    const currentUser = await getCurrentUser();
    const useWarehouseInventory = false;
    
    // Track products with serial keys to update after order creation
    const serialKeyUpdates = [];

    for (const product of products) {
      if (product.itemType !== "product") {
        continue;
      }
      
      // Store serial key info for later processing
      if (product.requiresSerialKeys && product.serialKey) {
        serialKeyUpdates.push({
          productId: product.id,
          serialKeyId: product.serialKey.id,
          key: product.serialKey.key
        });
        continue; // Skip regular inventory processing for serial key products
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

      // Handle serial keys for products
      if (product.requiresSerialKeys && product.serialKey) {
        const serialKeyId = product.serialKey.id;
        
        // Find the serial key in the product and mark it as assigned
        await Product.updateOne(
          { _id: product.id, "serialKeys._id": serialKeyId },
          {
            $set: {
              "serialKeys.$.isAssigned": true,
              "serialKeys.$.assignedAt": new Date(),
              "serialKeys.$.assignedTo": orderNumber.toString() // Use the order number as reference
            }
          }
        );
        
        // No need to decrease inventory as it's managed by serial key count
        continue; // Skip regular inventory processing for serial key products
      }
    }

    const highestOrder = await Orders.aggregate([
      { $match: { client: "Alalba" } },
      { $group: { _id: null, maxOrderNumber: { $max: "$orderNumber" } } },
    ]);

    const orderNumber =
      (highestOrder.length > 0 ? highestOrder[0].maxOrderNumber : 10000) + 1;

    // Create a new order with the orderNumber included
    const newOrder = await Orders.create({
      ...data,
      orderNumber, // Add the orderNumber to the new order
      fulfillment: false,
      paid: false,
      orderActivity: [
        {
          title: `${data.name.english} placed an order (Created by ${currentUser.username})`,
          status: "create",
          description: [],
          createdAt: new Date(),
        },
      ],
      client: "Alalba",
    });
    
    // Now update the serial keys AFTER order creation
    for (const update of serialKeyUpdates) {
      await Product.updateOne(
        { _id: update.productId, "serialKeys._id": update.serialKeyId },
        {
          $set: {
            "serialKeys.$.isAssigned": true,
            "serialKeys.$.assignedAt": new Date(),
            "serialKeys.$.assignedTo": orderNumber.toString()
          }
        }
      );
    }

    await Log.create({
      title: `Order #${orderNumber} is created`,
      page: "Orders",
      username: currentUser.username,
      // client: "Alalba",
    });

    return NextResponse.json(
      {
        message: "Order created",
        id: newOrder._id,
        orderNumber: newOrder.orderNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { message: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const { orderId, editProducts, newTotal, reasonForEditing } =
      await req.json();

    await connectMongoDB();
    const order = await Orders.findById(orderId);
    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    if (editProducts.length === 0) {
      return NextResponse.json(
        { message: "No products to edit" },
        { status: 400 }
      );
    }

    const currentUser = await getCurrentUser();
    const useWarehouseInventory = false;

    // Update order and product inventory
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
      } = product;

      if (quantity < 0) {
        return NextResponse.json(
          { message: "Quantity cannot be negative" },
          { status: 400 }
        );
      }

      // If product is being added during edit
      if (addDuringEdit) {
        // Add this block to handle newly added serial key products
        if (product.requiresSerialKeys && product.serialKey) {
          // Find the product and mark its serial key as assigned
          await Product.updateOne(
            { _id: id, "serialKeys._id": product.serialKey._id },
            {
              $set: {
                "serialKeys.$.isAssigned": true,
                "serialKeys.$.assignedAt": new Date(),
                "serialKeys.$.assignedTo": order.orderNumber.toString()
              }
            }
          );
          
          // Add product to order without inventory changes
          order.products.push({ ...product });
          continue; // Skip the rest of inventory processing
        }
        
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

            // orderProduct.selectedWarehouse = product.selectedWarehouse;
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
          (useWarehouseInventory && 
           warehouseQuantity.reduce((acc, warehouse) => acc + warehouse.quantity, 0) > 0) ||
          (!useWarehouseInventory && quantity > 0)
        ) {
          order.products.push({ ...product });
        }
      }

      // Find existing product in order
      const orderProduct = order.products.find((p) => p.id === id);
      if (!orderProduct) continue;

      // Prevent modifications to products with serial keys
      if (orderProduct.requiresSerialKeys) {
        // Only allow price changes for serial key products
        orderProduct.price = price;
        continue; // Skip quantity changes and inventory updates
      }

      const originalQuantity = orderProduct.quantity;
      const quantityDifference = quantity - originalQuantity;

      // Update order product quantity and price
      orderProduct.quantity = quantity;
      orderProduct.price = price;

      // Remove product if quantity is 0
      const totalQuantity = useWarehouseInventory
        ? warehouseQuantity.reduce(
            (acc, warehouse) => acc + warehouse.quantity,
            0
          )
        : quantity;

      if (totalQuantity === 0) {
        order.products = order.products.filter((p) => p.id !== id);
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
          const originalWarehouseQty = orderProduct.warehouseQuantity || [];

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

          // Update the order product's warehouse quantities
          orderProduct.warehouseQuantity = warehouseQuantity;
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
          const originalWarehouseQty = orderProduct.warehouseQuantity || [];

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

          // Update the order product's warehouse quantities
          orderProduct.warehouseQuantity = warehouseQuantity;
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

    // Update order total
    order.total = newTotal;
    order.markModified("products");

    const newOrderActivity = {
      title: `Order was edited by ${currentUser.username}`,
      status: "edit",
      description: [],
      createdAt: new Date(),
    };

    if (reasonForEditing !== "") {
      newOrderActivity.description.push({
        title: "Reason",
        description: reasonForEditing,
      });
    }

    order.orderActivity.push(newOrderActivity);
    await order.save();

    await Log.create({
      title: `Order #${order.orderNumber} is edited`,
      page: "Orders",
      username: currentUser.username,
      // client: "Alalba",
    });

    return NextResponse.json(
      { message: "Order updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Error updating order", error: error.message },
      { status: 500 }
    );
  }
}

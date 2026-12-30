import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Quotations from "../../../../models/quotations";
import Orders from "../../../../models/orders";
import Customers from "../../../../models/customers";
import Product from "../../../../models/products";
import { getCurrentUser } from "@/lib/getCurrentUser";
import Client from "@/models/client";

export async function POST(req) {
  try {
    const { quotationId } = await req.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();
    const client = await Client.findOne({ name: currentUser.client });
    const useWarehouseInventory = client.useWarehouseInventory;

    // Fetch existing orders to determine the order number
    const quotation = await Quotations.findById(quotationId);
    console.log(quotation);

    if (!quotation) {
      return NextResponse.json(
        { error: "Quotation not found" },
        { status: 404 }
      );
    }

    const customer = await Customers.findOne({ email: quotation.email });
    console.log(customer);
    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    const { products } = quotation;
    for (const product of products) {
      if (product.manageVariants) {
        const productInDB = await Product.findOne({
          "productVariants.id": product.id,
        });

        if (!productInDB) {
          if (!productInDB) {
            return NextResponse.json(
              { error: "Product not found" },
              { status: 404 }
            );
          }
        }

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

        const variant = productInDB.productVariants.find(
          (variant) => variant.id === product.id
        );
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
                error: `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode}`,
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
              return NextResponse.json({
                error: `Insufficient inventory for ${variant.title}`,
                status: 400,
              });
            }
          }
        }
      } else {
        const productInDB = await Product.findById(product.id);

        if (!productInDB) {
          return NextResponse.json(
            { error: "Product not found" },
            { status: 404 }
          );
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
              return NextResponse.json({
                error: `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode}`,
                status: 400,
              });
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
              return NextResponse.json({
                error: `Insufficient inventory for ${variant.title}`,
                status: 400,
              });
            }
          }
        }
      }
    }

    const highestOrder = await Orders.aggregate([
      { $group: { _id: null, maxOrderNumber: { $max: "$orderNumber" } } },
    ]);

    const orderNumber =
      (highestOrder.length > 0 ? highestOrder[0].maxOrderNumber : 10000) + 1;

    const newOrder = await Orders.create({
      client: currentUser.client,
      name: customer.name,
      email: quotation.email,
      phoneNumber: customer.phoneNumber,
      products: quotation.products,
      tax: quotation.tax,
      delivery: {
        name: "",
        rate: 0,
      },
      discount: quotation.discount,
      total: quotation.total,
      orderNumber,
      paid: false,
      fulfillment: false,
      paymentMethod: "",
      orderActivity: [
        {
          title: `${customer.name} placed an order`,
          status: "create",
          description: [],
          createdAt: new Date(),
        },
      ],
    });

    quotation.status = "accepted";
    await quotation.save();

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

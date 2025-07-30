import { getCurrentUser } from "../../../../lib/getCurrentUser";
import BackendUser from "../../../../models/BackendUser";
import Client from "../../../../models/client";
import Product from "../../../../models/products";
import Order from "../../../../models/orders";
import Log from "../../../../models/Log";
import Warehouse from "../../../../models/warehouse";
import { NextResponse } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import Quotation from "../../../../models/quotations";

export async function PATCH(req) {
  try {
    const { useWarehouseInventory } = await req.json();

    const currentUser = await getCurrentUser();
    await connectMongoDB();
    const backendUser = await BackendUser.findOne({
      username: currentUser.username,
    });

    if (!backendUser) {
      return NextResponse.json(
        { message: "You are not authorized to perform this action" },
        { status: 403 }
      );
    }
    const client = await Client.findOne({ name: backendUser.client });

    if (!client) {
      return NextResponse.json(
        { message: "You are not authorized to perform this action" },
        { status: 403 }
      );
    }

    client.useWarehouseInventory = useWarehouseInventory;
    await client.save();

    const clientProducts = await Product.find({ client: "Alalba" });
    const clientOrders = await Order.find({ client: "Alalba" });
    const clientQuotations = await Quotation.find({ client: "Alalba" });

    if (useWarehouseInventory) {
      await Warehouse.create({
        code: "DEF",
        name: "Default Warehouse",
        location: "",
        client: "Alalba",
      });

      for (const product of clientProducts) {
        if (!product.manageVariants) {
          product.warehouseInventory = [
            {
              warehouseCode: "DEF",
              inventory: product.inventory,
              inStock: product.inStock,
            },
          ];
          await product.save();
        } else {
          const updatedVariants = product.productVariants.map((variant) => ({
            ...variant,
            warehouseInventory: [
              {
                warehouseCode: "DEF",
                inventory: variant.inventory,
                inStock: variant.inStock,
              },
            ],
          }));

          product.productVariants = updatedVariants;
          await product.save(); // Save the product with variants
        }
      }
      for (const order of clientOrders) {
        // Map through products array to update each product
        order.products = order.products.map((product) => {
          // Set warehouseQuantity for the default warehouse using the product's quantity
          product.warehouseQuantity = [
            {
              warehouseCode: "DEF",
              quantity: product.quantity,
            },
          ];
          return product;
        });

        // Mark the products array as modified
        order.markModified("products");
        await order.save();
      }
      for (const quotation of clientQuotations) {
        // Map through products array to update each product
        quotation.products = quotation.products.map((product) => {
          // Set warehouseQuantity for the default warehouse using the product's quantity
          product.warehouseQuantity = [
            {
              warehouseCode: "DEF",
              quantity: product.quantity,
            },
          ];
          return product;
        });

        // Mark the products array as modified
        quotation.markModified("products");
        await quotation.save();
      }

      await Log.create({
        title: `Warehouse inventory enabled`,
        page: "Warehouse",
        username: currentUser.username,
        // client: currentUser.client,
      });
    } else {
      await Warehouse.deleteMany({
        client: "Alalba",
      });

      for (const product of clientProducts) {
        if (!product.manageVariants) {
          let combinedInventory = 0;
          product.warehouseInventory.forEach((warehouse) => {
            combinedInventory += warehouse.inventory;
          });
          product.inventory = combinedInventory;
          await product.save();
        } else {
          const updatedVariants = product.productVariants.map((variant) => {
            let combinedInventory = 0;
            variant.warehouseInventory.forEach((warehouse) => {
              combinedInventory += warehouse.inventory;
            });
            return { ...variant, inventory: combinedInventory };
          });
          product.productVariants = updatedVariants;
          await product.save(); // Save the product with variants
        }
      }

      for (const order of clientOrders) {
        // Map through products array to update each product
        order.products = order.products.map((product) => {
          if (product.warehouseQuantity) {
            // Calculate total quantity from all warehouses
            const totalQuantity = product.warehouseQuantity.reduce(
              (acc, warehouse) => acc + warehouse.quantity,
              0
            );

            // Update the product quantity
            product.quantity = totalQuantity;
            // Remove the warehouseQuantity array since we're disabling warehouse feature
            delete product.warehouseQuantity;
          }
          return product;
        });

        // Mark the products array as modified
        order.markModified("products");
        await order.save();
      }

      for (const quotation of clientQuotations) {
        // Map through products array to update each product
        quotation.products = quotation.products.map((product) => {
          if (product.warehouseQuantity) {
            // Calculate total quantity from all warehouses
            const totalQuantity = product.warehouseQuantity.reduce(
              (acc, warehouse) => acc + warehouse.quantity,
              0
            );

            // Update the product quantity
            product.quantity = totalQuantity;
            // Remove the warehouseQuantity array since we're disabling warehouse feature
            delete product.warehouseQuantity;
          }
          return product;
        });

        // Mark the products array as modified
        quotation.markModified("products");
        await quotation.save();
      }

      await Log.create({
        title: `Warehouse inventory disabled`,
        page: "Warehouse",
        username: currentUser.username,
        // client: currentUser.client,
      });
    }

    return NextResponse.json(
      { message: "Updated warehouse settings" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating warehouse settings:", error);
    return NextResponse.json(
      { message: "Failed to update warehouse settings", error: error.message },
      { status: 500 }
    );
  }
}

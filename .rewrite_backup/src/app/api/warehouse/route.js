import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Warehouse from "../../../models/warehouse";
import { getCurrentUser } from "@/lib/getCurrentUser";
import Client from "@/models/client";
import BackendUser from "@/models/BackendUser";
import Product from "../../../models/products";
import Log from "../../../models/Log";
import Orders from "../../../models/orders";

export async function GET(req) {
  try {
    const currentUser = await getCurrentUser();
    await connectMongoDB();
    const warehouses = await Warehouse.find({ client: "Alalba" });

    return NextResponse.json(
      { message: "Fetched Warehouses", warehouses },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Warehouses", error },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const { editedWarehouse, selectedWarehouse } = await req.json();

    const currentUser = await getCurrentUser();
    await connectMongoDB();

    const warehouse = await Warehouse.findOne({
      code: selectedWarehouse.code,
      client: "Alalba"
    });

    if (!warehouse) {
      return NextResponse.json(
        { message: "Warehouse not found" },
        { status: 404 }
      );
    }

    const findRepeatWarehouseCode = await Warehouse.findOne({
      code: editedWarehouse.code,
      client: "Alalba"
    });

    if (
      findRepeatWarehouseCode &&
      findRepeatWarehouseCode.code !== selectedWarehouse.code
    ) {
      return NextResponse.json(
        { message: "Warehouse code already exists" },
        { status: 500 }
      );
    }

    const clientProducts = await Product.find({ client: "Alalba" });
    for (const product of clientProducts) {
      if (!product.manageVariants) {
        // Update regular products
        product.warehouseInventory = product.warehouseInventory.map((inv) =>
          inv.warehouseCode === selectedWarehouse.code
            ? { ...inv, warehouseCode: editedWarehouse.code }
            : inv
        );
        await product.save();
      } else {
        // Update products with variants
        product.productVariants = product.productVariants.map((variant) => ({
          ...variant,
          warehouseInventory: variant.warehouseInventory.map((inv) =>
            inv.warehouseCode === selectedWarehouse.code
              ? { ...inv, warehouseCode: editedWarehouse.code }
              : inv
          ),
        }));
        await product.save();
      }
    }

    warehouse.code = editedWarehouse.code;
    warehouse.name = editedWarehouse.name;
    warehouse.address = editedWarehouse.address;

    await warehouse.save();

    await Log.create({
      title: `Warehouse inventory edited`,
      page: "Warehouse",
      username: currentUser.username,
      // client: currentUser.client,
    });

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

export async function POST(req) {
  try {
    await connectMongoDB();
    const currentUser = await getCurrentUser();
    const warehouse = await req.json();

    const findIfCodeExist = await Warehouse.find({ code: warehouse.code });

    if (findIfCodeExist.length > 0) {
      return NextResponse.json(
        { message: "Warehouse code already exists" },
        { status: 500 }
      );
    }

    if (warehouse.code === "") {
      return NextResponse.json(
        { message: "Warehouse code is required" },
        { status: 400 }
      );
    }

    const newWarehouse = await Warehouse.create({
      ...warehouse,
      client: "Alalba",
    });

    const clientProducts = await Product.find({ client: "Alalba" });
    const clientOrders = await Orders.find({ client: "Alalba" });

    for (const product of clientProducts) {
      if (!product.manageVariants) {
        let newWarehouseInventory = [
          ...product.warehouseInventory,
          {
            warehouseCode: warehouse.code,
            inventory: 0,
            inStock: false,
          },
        ];
        product.warehouseInventory = newWarehouseInventory;
        await product.save();
      } else {
        const updatedVariants = product.productVariants.map((variant) => {
          let newWarehouseInventory = [
            ...variant.warehouseInventory,
            {
              warehouseCode: warehouse.code,
              inventory: 0,
              inStock: false,
            },
          ];
          return { ...variant, warehouseInventory: newWarehouseInventory };
        });

        product.productVariants = updatedVariants;
        await product.save(); // Save the product with variants
      }
    }

    for (const order of clientOrders) {
      // Update each product in the order
      order.products = order.products.map((product) => {
        // If the product doesn't have warehouseQuantity, initialize it
        if (!product.warehouseQuantity) {
          product.warehouseQuantity = [];
        }

        // Add the new warehouse with 0 quantity
        product.warehouseQuantity = [
          ...product.warehouseQuantity,
          {
            warehouseCode: warehouse.code,
            quantity: 0,
          },
        ];

        return product;
      });

      // Mark the products array as modified to ensure MongoDB updates it
      order.markModified("products");
      await order.save();
    }

    await Log.create({
      title: `Warehouse "${warehouse.code}" created`,
      page: "Warehouse",
      username: currentUser.username,
      // client: currentUser.client,
    });

    return NextResponse.json(
      { message: "Warehouse created", warehouse: newWarehouse },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating warehouse:", error);
    return NextResponse.json(
      { message: "Failed to create warehouse", error },
      { status: 500 }
    );
  }
}

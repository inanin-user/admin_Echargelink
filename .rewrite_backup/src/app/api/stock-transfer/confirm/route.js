import { connectMongoDB } from "../../../../lib/mongodb";
import StockTransfer from "../../../../models/stockTransfer";
import Product from "../../../../models/products";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    await connectMongoDB();
    const { item, productId, stockTransferId, transferFrom, transferTo } = await req.json();

    const stockTransfer = await StockTransfer.findById(stockTransferId);

    if (stockTransfer.confirmed) {
      return NextResponse.json(
        { message: "This stock transfer has already been confirmed" },
        { status: 400 }
      );
    }

    if (item.manageVariants) {
      const productInDB = await Product.findOne({
        "productVariants.id": productId,
      });

      if (!productInDB) {
        return NextResponse.json(
          { message: "Product not found" }, 
          { status: 404 }
        );
      }
      // reduce from transferFrom
      // Find the product and specific warehouse variant first
      const productDoc = await Product.findOne(
        {
          "productVariants.id": productId,
          "productVariants.warehouseInventory.warehouseCode":
            transferFrom.warehouseCode,
        },
        {
          "productVariants.$": 1, // Project only the matching product variant
        }
      );

      // Calculate total transfer quantity
      const transferQuantity = transferTo.reduce(
        (acc, item) => acc + item.quantity,
        0
      );

      // Check if current inventory is sufficient
      const currentWarehouseInventory =
        productDoc.productVariants[0].warehouseInventory.find(
          (w) => w.warehouseCode === transferFrom.warehouseCode
        )?.inventory || 0;

      if (currentWarehouseInventory < transferQuantity) {
        return NextResponse.json(
          {
            error: "Insufficient inventory",
            current: warehouseInventory?.inventory || 0,
            requested: transferQuantity,
          },
          { status: 400 }
        );
      }

      // If sufficient, proceed with update
      await Product.updateOne(
        {
          "productVariants.id": productId,
        },
        {
          $inc: {
            "productVariants.$[variant].warehouseInventory.$[warehouse].inventory":
              -transferQuantity,
          },
        },
        {
          arrayFilters: [
            { "variant.id": productId },
            { "warehouse.warehouseCode": transferFrom.warehouseCode },
          ],
        }
      );

      // increase to transferTo
      for (const wh of transferTo) {
        await Product.updateOne(
          {
            "productVariants.id": productId,
          },
          {
            $inc: {
              "productVariants.$[variant].warehouseInventory.$[warehouse].inventory":
                wh.quantity,
            },
          },
          {
            arrayFilters: [
              { "variant.id": productId },
              { "warehouse.warehouseCode": wh.warehouseCode },
            ],
          }
        );
      }
    } else {
      const productInDB = await Product.findById(productId);

      if (!productInDB) {
        return NextResponse.json(
          { message: "Product not found" }, 
          { status: 404 }
        );
      }

      // reduce from transferFrom

      // First, check inventory sufficiency
      const product = await Product.findOne({
        _id: productId,
        "warehouseInventory.warehouseCode": transferFrom.warehouseCode,
      });

      // Calculate total transfer quantity
      const transferQuantity = transferTo.reduce(
        (acc, item) => acc + item.quantity,
        0
      );

      // Find specific warehouse inventory
      const currentWarehouseInventory =
        product.warehouseInventory.find(
          (w) => w.warehouseCode === transferFrom.warehouseCode
        )?.inventory || 0;

      // Check inventory sufficiency
      if (currentWarehouseInventory < transferQuantity) {
        return NextResponse.json(
          {
            error: "Insufficient inventory",
            current: warehouseInventory?.inventory || 0,
            requested: transferQuantity,
          },
          { status: 400 }
        );
      }

      // Proceed with update if sufficient
      await Product.updateOne(
        {
          _id: productId,
          "warehouseInventory.warehouseCode": transferFrom.warehouseCode,
        },
        {
          $inc: {
            "warehouseInventory.$.inventory": -transferQuantity,
          },
        }
      );

      // increase to transferTo
      for (const wh of transferTo) {
        await Product.updateOne(
          {
            _id: productId,
            "warehouseInventory.warehouseCode": wh.warehouseCode,
          },
          {
            $inc: {
              "warehouseInventory.$.inventory": wh.quantity,
            },
          }
        );
      }
    }

    stockTransfer.transferFrom = transferFrom;
    stockTransfer.transferTo = transferTo;
    stockTransfer.confirmed = true;
    await stockTransfer.save();

    return NextResponse.json(
      { message: "Confirmed stock transfer" },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Failed to confirm stock transfer", error: err.message },
      { status: 500 }
    );
  }
}

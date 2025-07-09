import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";
import StockTransfer from "../../../models/stockTransfer";
import Product from "../../../models/products";
import Client from "../../../models/client";

export async function GET(req) {
  try {
    const currentUser = await getCurrentUser();
    await connectMongoDB();
    const stockTransfer = await StockTransfer.find({
      client: currentUser.client,
    }).sort({
      createdAt: -1,
    });
    return NextResponse.json(
      { message: "Fetched stock transfer", stockTransfer },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Failed to fetch stock transfer", error: err.message },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    await connectMongoDB();
    const { id, transferFrom, transferTo } = await req.json();

    const stockTransfer = await StockTransfer.findByIdAndUpdate(
      id,
      { transferFrom, transferTo },
      { new: true }
    );

    if (!stockTransfer) {
      return NextResponse.json(
        { message: "Stock transfer not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: "Stock transfer updated", stockTransfer },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error updating stock transfer:", err);
    return NextResponse.json(
      { message: "Failed to update stock transfer", error: err.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await connectMongoDB();
    const currentUser = await getCurrentUser();
    const client = await Client.findOne({ name: currentUser.client });
    const { transferFrom, transferTo, item: product } = await req.json();

    const newStockTransfer = new StockTransfer({
      username: currentUser.username,
      client: currentUser.client,
      title: product.title,
      sku: product.sku,
      productId: product.id,
      variant:
        product.manageVariants && product.options.length > 0
          ? product.options.map((option) => option.optionValue).join(", ")
          : "",
      transferFrom,
      transferTo,
      confirmed: false,
      manageVariants: product.manageVariants,
    });

    await newStockTransfer.save();

    return NextResponse.json(
      { message: "Created stock transfer", stockTransfer: newStockTransfer },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Failed to create stock transfer", error: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    await connectMongoDB();
    const { id } = await req.json();
    await StockTransfer.findByIdAndDelete(id);

    return NextResponse.json(
      { message: "Deleted stock transfer" },
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Failed to delete stock transfer", error: err.message },
      { status: 500 }
    );
  }
}

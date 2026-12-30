import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectMongoDB } from "../../../../lib/mongodb";
import Product from "../../../../models/products";
import Log from "../../../../models/Log";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function PATCH(req) {
  try {
    const { orderedIds } = await req.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return NextResponse.json(
        { message: "orderedIds must be a non-empty array" },
        { status: 400 }
      );
    }

    const uniqueIds = [...new Set(orderedIds.map((id) => String(id)))];
    if (uniqueIds.length !== orderedIds.length) {
      return NextResponse.json(
        { message: "orderedIds must not contain duplicates" },
        { status: 400 }
      );
    }

    const objectIds = [];
    for (const id of uniqueIds) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json(
          { message: `Invalid product id: ${id}` },
          { status: 400 }
        );
      }
      objectIds.push(new mongoose.Types.ObjectId(id));
    }

    const products = await Product.find({
      _id: { $in: objectIds },
      client: "Alalba",
    }).select("_id");

    if (products.length !== objectIds.length) {
      return NextResponse.json(
        { message: "One or more products were not found" },
        { status: 404 }
      );
    }

    const operations = uniqueIds.map((id, index) => ({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(id), client: "Alalba" },
        update: { $set: { sortOrder: index + 1 } },
      },
    }));

    await Product.collection.bulkWrite(operations);

    await Log.create({
      title: `Product list order updated (${uniqueIds.length} products)`,
      page: "Product",
      username: currentUser.username,
    });

    return NextResponse.json({
      message: "Product order updated",
    });
  } catch (error) {
    console.error("Error reordering products:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

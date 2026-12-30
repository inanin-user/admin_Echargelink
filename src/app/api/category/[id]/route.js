import { NextResponse } from "next/server";
import db from "@/lib/db";
import fs from "fs/promises";
import path from "path";

/** @typedef {import("@/mysql_types/category").CategoryRow} CategoryRow */
/** @typedef {import("@/mysql_types/product").ProductRow} ProductRow */

/**
 * GET /api/category/[id]
 * @param {import("next/server").NextRequest} request
 * @param {{ params: { id: string } }} ctx
 */
export async function GET(request, { params }) {
  const [rows] = await db.query(
    "SELECT id AS _id, categoryName, products, categoryImage, client, created_at, updated_at FROM categories WHERE id = ?",
    [params.id]
  );
  if (!rows || rows.length === 0) {
    return NextResponse.json({ category: null });
  }
  const category = rows[0];
  let productIds = [];
  try {
    productIds = JSON.parse(category.products) || [];
  } catch {
    productIds = [];
  }
  if (productIds.length > 0) {
    const placeholders = productIds.map(() => "?").join(",");
    const [prodRows] = await db.query(
      `SELECT id AS _id, title, description, price, images, created_at, updated_at FROM products WHERE id IN (${placeholders})`,
      productIds
    );
    category.products = prodRows;
  } else {
    category.products = [];
  }
  return NextResponse.json({ category });
}

/**
 * DELETE /api/category/[id]
 * @param {import("next/server").NextRequest} request
 * @param {{ params: { id: string } }} ctx
 */
export async function DELETE(request, { params }) {
  const [rows] = await db.query(
    "SELECT categoryImage FROM categories WHERE id = ?",
    [params.id]
  );
  if (!rows || rows.length === 0) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }
  const { categoryImage } = rows[0];
  if (categoryImage && !categoryImage.startsWith("/")) {
    const imagePath = path.join(
      process.cwd(),
      "public",
      "uploads",
      "categories",
      categoryImage
    );
    try {
      await fs.unlink(imagePath);
    } catch (error) {
      console.error("Error deleting category image:", error);
    }
  }
  await db.query("DELETE FROM categories WHERE id = ?", [params.id]);
  return NextResponse.json({ message: "Category deleted successfully" });
}

/**
 * PUT /api/category/[id]
 * @param {import("next/server").NextRequest} request
 * @param {{ params: { id: string } }} ctx
 */
export async function PUT(request, { params }) {
  try {
    const { categoryName, products, categoryImage } = await request.json();
    const [rows] = await db.query("SELECT * FROM categories WHERE id = ?", [params.id]);
    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }
    const current = rows[0];
    const oldImageFilename = current.categoryImage;
    let newImageFilename = oldImageFilename;
    if (categoryImage && categoryImage !== oldImageFilename) {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/category/${params.id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ categoryImage, oldImageFilename }),
        });
        if (!response.ok) throw new Error(`File handler API error: ${response.statusText}`);
        const data = await response.json();
        newImageFilename = data.newImageFilename || null;
      } catch (error) {
        console.error("Error calling file handler API:", error);
        return NextResponse.json({ error: "Error processing file" }, { status: 500 });
      }
    }
    const prodJson = JSON.stringify(products || []);
    await db.query(
      "UPDATE categories SET categoryName = ?, products = ?, categoryImage = ?, updated_at = NOW() WHERE id = ?",
      [categoryName, prodJson, newImageFilename, params.id]
    );
    const [updatedRows] = await db.query("SELECT * FROM categories WHERE id = ?", [params.id]);
    const updated = updatedRows[0];
    updated.products = JSON.parse(updated.products) || [];
    return NextResponse.json({ category: updated });
  } catch (error) {
    console.error("Error updating category:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

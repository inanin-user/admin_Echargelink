import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
/** @typedef {import("@/mysql_types/category").CategoryRow} CategoryRow */
/** @typedef {import("@/mysql_types/category").CategoryPayload} CategoryPayload */

export async function POST(request) {
  try {
    const currentUser = await getCurrentUser();
    const { categoryName, products, tempImageFileName } = await request.json();

    if (!categoryName) {
      return NextResponse.json({ error: "Category name is required" }, { status: 400 });
    }

    const trimmedCategoryName = categoryName.trimEnd();

    // Check if a category with the same name already exists for the client
    const [existing] = await db.execute(
      `SELECT id AS _id FROM categories WHERE category_name = ? AND client = ? LIMIT 1`,
      [trimmedCategoryName, currentUser.client]
    );
    if (existing && existing._id) {
      return NextResponse.json(
        { error: "A category with this name already exists" },
        { status: 409 }
      );
    }

    // Insert new category
    const insertResult = await db.execute(
      `INSERT INTO categories (category_name, client, products, category_image) VALUES (?, ?, ?, ?)`,
      [trimmedCategoryName, currentUser.client, JSON.stringify(products || []), null]
    );
    const newCategoryId = insertResult[0]?.insertId;

    // Update products with new category
    if (products && products.length > 0 && newCategoryId) {
      const placeholders = products.map(() => "? ").join(", ");
      await db.execute(
        `UPDATE products SET categories = JSON_ARRAY_APPEND(IFNULL(categories, JSON_ARRAY()), '$', ?) WHERE id IN (${placeholders})`,
        [newCategoryId, ...products]
      );
    }

    let finalFileName = null;
    if (tempImageFileName) {
      const cPanelResponse = await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/category/addCategory`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tempImageFileName, categoryId: newCategoryId })
      });
      const cPanelResult = await cPanelResponse.json();
      if (!cPanelResponse.ok) {
        throw new Error(cPanelResult.error || "Failed to process image on cPanel server");
      }
      finalFileName = cPanelResult.finalFileName;
      // Update category image
      await db.execute(`UPDATE categories SET category_image = ? WHERE id = ?`, [finalFileName, newCategoryId]);
    }

    return NextResponse.json({ message: "Category added successfully", categoryId: newCategoryId }, { status: 201 });
  } catch (error) {
    console.error("Error adding category:", error);
    return NextResponse.json({ error: "Error adding category", details: error.message }, { status: 500 });
  }
}

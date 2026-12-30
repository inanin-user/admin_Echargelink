import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 10;
  const offset = (page - 1) * limit;

  try {
    const [rows] = await db.execute("SELECT * FROM products LIMIT ? OFFSET ?", [limit, offset]);
    const [countRows] = await db.execute("SELECT COUNT(*) AS count FROM products");
    return NextResponse.json({
      data: rows,
      meta: {
        page,
        limit,
        total: countRows[0].count,
        totalPages: Math.ceil(countRows[0].count / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ message: "Error fetching products" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const productData = await req.json();
    const currentUser = await getCurrentUser();

    const { title, description, price, category, manageVariants, productVariants } = productData;

    const [result] = await db.execute(
      "INSERT INTO products (title, description, price, category) VALUES (?, ?, ?, ?)",
      [title, description, price, category]
    );
    const newProductId = result.insertId;

    if (manageVariants && productVariants) {
      for (const variant of productVariants) {
        if (variant.inventory > 0) {
          await db.execute(
            "INSERT INTO inventory_in_out (product_id, product_name, quantity, old_quantity, new_quantity, date, type, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [
              newProductId,
              `${title} - ${variant.name}`,
              variant.inventory,
              0,
              variant.inventory,
              new Date(),
              "IN",
              `Initial variant inventory set by ${currentUser.username}`
            ]
          );
        }
      }
    }

    await db.execute(
      "INSERT INTO logs (title, page, username) VALUES (?, ?, ?)",
      [
        `Product \"${title}\" is created`,
        "Product",
        currentUser.username
      ]
    );

    return NextResponse.json({ message: "Product added", id: newProductId }, { status: 201 });
  } catch (error) {
    console.error("Error saving product:", error);
    return NextResponse.json({ message: error.message, stack: error.stack }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    const currentUser = await getCurrentUser();

    const placeholders = ids.map(() => "?").join(",");
    const [deleteResult] = await db.execute(`DELETE FROM products WHERE id IN (${placeholders})`, ids);

    if (!deleteResult.affectedRows) {
      return NextResponse.json({ message: "No products found to delete" }, { status: 404 });
    }

    await db.execute(
      `UPDATE categories SET products = JSON_REMOVE(products, '$[*]') WHERE JSON_CONTAINS(products, ?)`,
      [JSON.stringify(ids)]
    );

    await db.execute(
      "INSERT INTO logs (title, page, username) VALUES (?, ?, ?)",
      [
        `${deleteResult.affectedRows} product(s) deleted`,
        "Product",
        currentUser.username
      ]
    );

    return NextResponse.json(
      { message: `${deleteResult.affectedRows} product(s) deleted successfully and categories updated` },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting products and updating categories:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

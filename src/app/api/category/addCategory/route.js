// import { NextResponse } from "next/server";
// import { connectMongoDB } from "@/lib/mongodb";
// import Category from "../../../../models/categories";
// import Product from "../../../../models/products";
// import { rename, mkdir, access } from "fs/promises";
// import path from "path";
// import { getCurrentUser } from "@/lib/getCurrentUser";

// async function ensureDirectoryExists(directory) {
//   try {
//     await access(directory);
//   } catch (error) {
//     if (error.code === "ENOENT") {
//       await mkdir(directory, { recursive: true });
//     } else {
//       throw error;
//     }
//   }
// }

// export async function POST(request) {
//   try {
//     await connectMongoDB();
//     const currentUser = await getCurrentUser();

//     const { categoryName, products, tempImageFileName } = await request.json();

//     if (!categoryName) {
//       return NextResponse.json(
//         { error: "Category name is required" },
//         { status: 400 }
//       );
//     }

//     const trimmedCategoryName = categoryName.trimEnd();

//     // Check if a category with the same name already exists
//     const existingCategory = await Category.findOne({
//       categoryName: trimmedCategoryName,
//       client: currentUser.client,
//     });
//     if (existingCategory) {
//       return NextResponse.json(
//         { error: "A category with this name already exists" },
//         { status: 409 }
//       );
//     }

//     // Create a new category
//     const newCategory = new Category({
//       client: currentUser.client,
//       categoryName: trimmedCategoryName,
//       products: products || [],
//       categoryImage: tempImageFileName
//         ? `category_${Date.now()}${path.extname(tempImageFileName)}`
//         : null,
//     });

//     // Save the new category
//     await newCategory.save();

//     // If products were provided, update their categories
//     if (products && products.length > 0) {
//       await Product.updateMany(
//         { _id: { $in: products } },
//         { $addToSet: { categories: newCategory._id } }
//       );
//     }

//     // If an image was uploaded, move it from temp to final location
//     if (tempImageFileName) {
//       const tempFilePath = path.join(
//         process.cwd(),
//         "public",
//         "temp_uploads",
//         tempImageFileName
//       );
//       const finalFileName = `category_${newCategory._id}${path.extname(
//         tempImageFileName
//       )}`;
//       const categoriesDir = path.join(
//         process.cwd(),
//         "public",
//         "uploads",
//         "categories"
//       );
//       const finalFilePath = path.join(categoriesDir, finalFileName);

//       // Ensure the directories exist
//       await ensureDirectoryExists(path.dirname(tempFilePath));
//       await ensureDirectoryExists(categoriesDir);

//       try {
//         await access(tempFilePath);
//       } catch (error) {
//         if (error.code === "ENOENT") {
//           console.error(`Temporary file not found: ${tempFilePath}`);
//           return NextResponse.json(
//             { error: "Temporary image file not found" },
//             { status: 404 }
//           );
//         }
//         throw error;
//       }

//       await rename(tempFilePath, finalFilePath);

//       // Update the category with the final image filename
//       newCategory.categoryImage = finalFileName;
//       await newCategory.save();
//     }

//     return NextResponse.json(
//       {
//         message: "Category added successfully",
//         categoryId: newCategory._id,
//       },
//       { status: 201 }
//     );
//   } catch (error) {
//     console.error("Error adding category:", error);
//     return NextResponse.json(
//       { error: "Error adding category", details: error.message },
//       { status: 500 }
//     );
//   }
// }

import { NextResponse } from "next/server";
import { connectMongoDB } from "@/lib/mongodb";
import Category from "../../../../models/categories";
import Product from "../../../../models/products";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function POST(request) {
  try {
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    const { categoryName, products, tempImageFileName } = await request.json();

    if (!categoryName) {
      return NextResponse.json(
        { error: "Category name is required" },
        { status: 400 }
      );
    }

    const trimmedCategoryName = categoryName.trimEnd();

    // Check if a category with the same name already exists
    const existingCategory = await Category.findOne({
      categoryName: trimmedCategoryName,
      client: currentUser.client,
    });
    if (existingCategory) {
      return NextResponse.json(
        { error: "A category with this name already exists" },
        { status: 409 }
      );
    }

    // Create a new category
    const newCategory = new Category({
      client: currentUser.client,
      categoryName: trimmedCategoryName,
      products: products || [],
      categoryImage: null, // Initialize as null, update later if image is processed
    });

    // Save the new category
    await newCategory.save();

    // If products were provided, update their categories
    if (products && products.length > 0) {
      await Product.updateMany(
        { _id: { $in: products } },
        { $addToSet: { categories: newCategory._id } }
      );
    }

    // If an image was uploaded, send request to cPanel server for processing
    let finalFileName = null;
    if (tempImageFileName) {
      const cPanelResponse = await fetch(
        `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/category/addCategory`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Include authentication if needed, e.g., Authorization: `Bearer ${API_TOKEN}`
          },
          body: JSON.stringify({
            tempImageFileName,
            categoryId: newCategory._id,
          }),
        }
      );

      const cPanelResult = await cPanelResponse.json();
      if (!cPanelResponse.ok) {
        throw new Error(
          cPanelResult.error || "Failed to process image on cPanel server"
        );
      }

      finalFileName = cPanelResult.finalFileName;

      // Update the category with the final image filename
      newCategory.categoryImage = finalFileName;
      await newCategory.save();
    }

    return NextResponse.json(
      {
        message: "Category added successfully",
        categoryId: newCategory._id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error adding category:", error);
    return NextResponse.json(
      { error: "Error adding category", details: error.message },
      { status: 500 }
    );
  }
}
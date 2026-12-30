import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Category from "../../../../models/categories";
import fs from "fs/promises";
import path from "path";

export async function GET(request, { params }) {
  await connectMongoDB();
  const category = await Category.findById(params.id).populate("products");
  return NextResponse.json({ category });
}

export async function DELETE(request, { params }) {
  await connectMongoDB();
  console.log(params.id);
  const category = await Category.findById(params.id);

  if (!category) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  // Delete the category image if it exists
  if (category.categoryImage && !category.categoryImage.startsWith("/")) {
    const imagePath = path.join(
      process.cwd(),
      "public",
      "uploads",
      "categories",
      category.categoryImage
    );
    try {
      await fs.unlink(imagePath);
    } catch (error) {
      console.error("Error deleting category image:", error);
    }
  }

  // Delete the category from the database
  await Category.findByIdAndDelete(params.id);

  return NextResponse.json({ message: "Category deleted successfully" });
}

// export async function PUT(request, { params }) {
//   await connectMongoDB();
//   const { categoryName, products, categoryImage } = await request.json();
// console.log('categoryImage: ', categoryImage)
//   // Fetch the current category to get the old image filename
//   const currentCategory = await Category.findById(params.id);
//   const oldImageFilename = currentCategory.categoryImage;

//   let newImageFilename = oldImageFilename;

//   if (categoryImage === "/") {
//     newImageFilename = null
//   } else if (categoryImage !== currentCategory.categoryImage) {
//     const tempFilePath = path.join(
//       process.cwd(),
//       "public",
//       "temp_uploads",
//       categoryImage
//     );
//     const random = Math.random().toString(36).substr(2, 9);

//     const newFileName = `category_${params.id}_${random}${path.extname(categoryImage)}`;
//     const categoriesDir = path.join(
//       process.cwd(),
//       "public",
//       "uploads",
//       "categories"
//     );
//     const newFilePath = path.join(categoriesDir, newFileName);

//     try {
//       // Ensure the categories directory exists
//       await fs.mkdir(categoriesDir, { recursive: true });

//       // Move the file from temp to categories
//       await fs.rename(tempFilePath, newFilePath);

//       // Update the new image filename
//       newImageFilename = newFileName;

//       console.log(oldImageFilename, newImageFilename);

//       // If there's an old image and it's different from the new one, delete it
//       if (
//         oldImageFilename &&
//         oldImageFilename !== newFileName &&
//         !oldImageFilename.startsWith("/")
//       ) {
//         const oldImagePath = path.join(
//           process.cwd(),
//           "public",
//           "uploads",
//           "categories",
//           oldImageFilename
//         );
//         try {
//           await fs.unlink(oldImagePath);
//         } catch (error) {
//           console.error("Error deleting old image:", error);
//         }
//       }
//     } catch (error) {
//       console.error("Error processing new image:", error);
//       return NextResponse.json(
//         { error: "Error processing new image" },
//         { status: 500 }
//       );
//     }
//   }

//   console.log("new image filename: ", newImageFilename)

//   // Update the category
//   const updatedCategory = await Category.findByIdAndUpdate(
//     params.id,
//     { categoryName, products, categoryImage: newImageFilename },
//     { new: true }
//   );

//   return NextResponse.json({ category: updatedCategory });
// }

export async function PUT(request, { params }) {
  try {
    await connectMongoDB();
    const { categoryName, products, categoryImage } = await request.json();

    // Fetch the current category to get the old image filename
    const currentCategory = await Category.findById(params.id);
    if (!currentCategory) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }
    const oldImageFilename = currentCategory.categoryImage;

    let newImageFilename = oldImageFilename;

    // If there's a categoryImage change, call the cPanel file handler API
    if (categoryImage && categoryImage !== oldImageFilename) {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/category/${params.id}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ categoryImage, oldImageFilename }),
          }
        );

        if (!response.ok) {
          throw new Error(`File handler API error: ${response.statusText}`);
        }

        const data = await response.json();
        newImageFilename = data.newImageFilename || null;
      } catch (error) {
        console.error("Error calling file handler API:", error);
        return NextResponse.json(
          { error: "Error processing file" },
          { status: 500 }
        );
      }
    }

    // Update the category in MongoDB
    const updatedCategory = await Category.findByIdAndUpdate(
      params.id,
      { categoryName, products, categoryImage: newImageFilename },
      { new: true }
    );

    return NextResponse.json({ category: updatedCategory });
  } catch (error) {
    console.error("Error updating category:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

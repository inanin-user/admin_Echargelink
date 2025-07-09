import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Suppliers from "../../../../../models/suppliers";
import Customers from "../../../../../models/customers";
import { getSession } from "../../../../../lib/session";
import BackendUser from "../../../../../models/BackendUser";
import path from "path";
import fs from "fs/promises";

// const supplierDir = path.join(process.cwd(), "public", "uploads", "suppliers");

// const customerDir = path.join(process.cwd(), "public", "uploads", "customers");

// export async function POST(req) {
//   const { email } = await req.json();
//   await connectMongoDB();
//   const session = await getSession();
//   const currentUser = await BackendUser.findById(
//     session.user ? session.user.id : ""
//   );

//   try {
//     const supplier = await Suppliers.findOne({
//       email,
//       client: currentUser.client,
//     });

//     const findIfExist = await Customers.findOne({
//       email,
//       client: currentUser.client,
//     });

//     if (findIfExist) {
//       return NextResponse.json(
//         { message: "Customer email already exists" },
//         { status: 409 }
//       );
//     }

//     let customerImage = "";
//     if (supplier.supplierImage) {
//       // Construct full source and destination paths
//       const sourcePath = path.join(supplierDir, supplier.supplierImage);
//       const newFileName = supplier.supplierImage.replace("supplier", "customer");
//       const destPath = path.join(customerDir, newFileName);

//       try {
//         // Ensure destination directory exists
//         await fs.mkdir(supplierDir, { recursive: true });
//         // Copy the file
//         await fs.copyFile(sourcePath, destPath);
//         customerImage = newFileName;
//       } catch (copyError) {
//         console.error("Error copying image:", copyError);
//       }
//     }

//     await Customers.create({
//       email,
//       client: currentUser.client,
//       name: supplier.name,
//       phoneNumber: supplier.phoneNumber,
//       address: supplier.address,
//       customerImage
//     });

//     return NextResponse.json({ message: "Customer created" }, { status: 201 });
//   } catch (error) {
//     console.error("Error creating customer:", error);
//     return NextResponse.json(
//       { message: "Failed to create customer", error },
//       { status: 500 }
//     );
//   }
// }

export async function POST(req) {
  try {
    const { email } = await req.json();
    await connectMongoDB();
    const session = await getSession();
    const currentUser = await BackendUser.findById(
      session.user ? session.user.id : ""
    );

    if (!currentUser) {
      return NextResponse.json(
        { message: "User not authenticated" },
        { status: 401 }
      );
    }

    // Check for existing supplier and customer
    const supplier = await Suppliers.findOne({
      email,
      client: currentUser.client,
    });

    if (!supplier) {
      return NextResponse.json(
        { message: "Supplier not found" },
        { status: 404 }
      );
    }

    const findIfExist = await Customers.findOne({
      email,
      client: currentUser.client,
    });

    if (findIfExist) {
      return NextResponse.json(
        { message: "Customer email already exists" },
        { status: 409 }
      );
    }

    let customerImage = "";
    if (supplier.supplierImage) {
      // Call the cPanel file handler API to copy the image
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/suppliers/convert/customer`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sourceImage: supplier.supplierImage,
              sourceDir: "suppliers",
              destDir: "customers",
              prefix: "customer",
            }),
          }
        );

        if (!response.ok) {
          throw new Error(`File handler API error: ${response.statusText}`);
        }

        const data = await response.json();
        customerImage = data.newFileName || "";
      } catch (error) {
        console.error("Error calling file handler API:", error);
        customerImage = ""; // Continue without image on failure
      }
    }

    // Create the customer in MongoDB
    await Customers.create({
      email,
      client: currentUser.client,
      name: supplier.name,
      phoneNumber: supplier.phoneNumber,
      address: supplier.address,
      customerImage,
    });

    return NextResponse.json({ message: "Customer created" }, { status: 201 });
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json(
      { message: "Failed to create customer", error: error.message },
      { status: 500 }
    );
  }
}
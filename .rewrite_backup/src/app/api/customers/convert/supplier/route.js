// import { NextResponse } from "next/server";
// import { connectMongoDB } from "../../../../../lib/mongodb";
// import Customers from "../../../../../models/customers";
// import Suppliers from "../../../../../models/suppliers";
// import { getSession } from "../../../../../lib/session";
// import BackendUser from "../../../../../models/BackendUser";
// import path from "path";
// import fs from "fs/promises";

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
//     const customer = await Customers.findOne({
//       email,
//       client: currentUser.client,
//     });

//     const findIfExist = await Suppliers.findOne({
//       email,
//       client: currentUser.client,
//     });

//     if (findIfExist) {
//       return NextResponse.json(
//         { message: "Supplier email already exists" },
//         { status: 409 }
//       );
//     }

//     let supplierImage = "";
//     if (customer.customerImage) {
//       // Construct full source and destination paths
//       const sourcePath = path.join(customerDir, customer.customerImage);
//       const newFileName = customer.customerImage.replace("customer", "supplier");
//       const destPath = path.join(supplierDir, newFileName);

//       try {
//         // Ensure destination directory exists
//         await fs.mkdir(supplierDir, { recursive: true });
//         // Copy the file
//         await fs.copyFile(sourcePath, destPath);
//         supplierImage = newFileName;
//       } catch (copyError) {
//         console.error("Error copying image:", copyError);
//       }
//     }

//     await Suppliers.create({
//       email,
//       client: currentUser.client,
//       name: customer.name,
//       phoneNumber: customer.phoneNumber,
//       address: customer.address,
//       supplierImage
//     });

//     return NextResponse.json({ message: "Supplier created" }, { status: 201 });
//   } catch (error) {
//     console.error("Error creating supplier:", error);
//     return NextResponse.json(
//       { message: "Failed to create supplier", error },
//       { status: 500 }
//     );
//   }
// }

import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Customers from "../../../../../models/customers";
import Suppliers from "../../../../../models/suppliers";
import { getSession } from "../../../../../lib/session"; // Your session logic
import BackendUser from "../../../../../models/BackendUser"; // Your Mongoose BackendUser model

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

    // Check for existing customer and supplier
    const customer = await Customers.findOne({
      email,
      client: currentUser.client,
    });

    if (!customer) {
      return NextResponse.json(
        { message: "Customer not found" },
        { status: 404 }
      );
    }

    const findIfExist = await Suppliers.findOne({
      email,
      client: currentUser.client,
    });

    if (findIfExist) {
      return NextResponse.json(
        { message: "Supplier email already exists" },
        { status: 409 }
      );
    }

    let supplierImage = "";
    if (customer.customerImage) {
      // Call the cPanel file handler API to copy the image
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/customers/convert/supplier`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sourceImage: customer.customerImage,
              sourceDir: "customers",
              destDir: "suppliers",
              prefix: "supplier",
            }),
          }
        );

        if (!response.ok) {
          throw new Error(`File handler API error: ${response.statusText}`);
        }

        const data = await response.json();
        supplierImage = data.newFileName || "";
      } catch (error) {
        console.error("Error calling file handler API:", error);
        supplierImage = ""; // Continue without image on failure
      }
    }

    // Create the supplier in MongoDB
    await Suppliers.create({
      email,
      client: currentUser.client,
      name: customer.name,
      phoneNumber: customer.phoneNumber,
      address: customer.address,
      supplierImage,
    });

    return NextResponse.json({ message: "Supplier created" }, { status: 201 });
  } catch (error) {
    console.error("Error creating supplier:", error);
    return NextResponse.json(
      { message: "Failed to create supplier", error: error.message },
      { status: 500 }
    );
  }
}

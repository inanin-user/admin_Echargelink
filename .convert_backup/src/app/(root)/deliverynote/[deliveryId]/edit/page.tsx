import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "@/lib/mongodb";
import Client from "@/models/client";
import Product from "@/models/products";
import mongoose from "mongoose";
import { redirect } from "next/navigation";
import React from "react";
import { IProduct } from "../../../../../../types/orders";
import { ProductVariantsItem } from "../../../../../../types/addProductComponent";
import DeliveryNote from "@/models/deliveryNote";
import EditDeliveryNoteComponent from "@/components/deliveryNote/edit/EditDeliveryNoteComponent";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

interface Params {
  deliveryId: string;
}

// Helper function to safely convert Mongoose document to plain object
const sanitizeMongooseObject = (obj: any) => {
  const plainObj = JSON.parse(JSON.stringify(obj));
  return plainObj;
};

const page = async ({ params }: { params: Params }) => {
  await connectMongoDB();
  if (!mongoose.isValidObjectId(params.deliveryId)) {
    redirect("/orders");
  }

  const currentUser = await getCurrentUser();
  const client = await Client.findOne({ name: currentUser.client });
  const deliveryNote = await DeliveryNote.findById(params.deliveryId);

  if (!deliveryNote) {
    redirect("/deliverynote");
  }

  // Convert order to plain object first
  const plainDeliveryNote = sanitizeMongooseObject(deliveryNote);

  // Create a new array to store updated products
  const updatedProducts = await Promise.all(
    plainDeliveryNote.products.map(async (product: IProduct) => {
      if (product.itemType === "product") {
        try {
          // First try to find variant product
          const variantProduct = await Product.findOne({
            "productVariants.id": product.id,
          });

          if (variantProduct) {
            // Handle variant product
            const variant = variantProduct.productVariants.find(
              (v: ProductVariantsItem) => v.id === product.id
            );

            if (variant) {
              return {
                ...product,
                manageVariants: true,
                trackInventory: variantProduct.variantTrackInventory,
                warehouseInventory: client.useWarehouseInventory
                  ? sanitizeMongooseObject(variant.warehouseInventory)
                  : undefined,
                inventory: variant.inventory,
              };
            }
          } else if (mongoose.isValidObjectId(product.id)) {
            // Try to find standalone product
            const standaloneProduct = await Product.findById(product.id);

            if (standaloneProduct) {
              return {
                ...product,
                manageVariants: false,
                trackInventory: standaloneProduct.trackInventory,
                warehouseInventory: client.useWarehouseInventory
                  ? sanitizeMongooseObject(standaloneProduct.warehouseInventory)
                  : undefined,
                inventory: standaloneProduct.inventory,
              };
            }
          }
        } catch (error) {
          console.error("Error processing product:", error);
          return product; // Return original product if there's an error
        }
      }
      return product; // Return original product if it's a custom item or product not found
    })
  );

  // Create updated order object with new product information
  const updatedDeliveryNote = {
    ...plainDeliveryNote,
    products: updatedProducts,
  };

  return (
    <EditDeliveryNoteComponent
      deliveryNote={updatedDeliveryNote}
      useWarehouseInventory={client.useWarehouseInventory}
    />
  );
};

export default page;

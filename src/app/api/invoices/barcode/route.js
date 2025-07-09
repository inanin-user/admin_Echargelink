import { connectMongoDB } from "../../../../lib/mongodb";
import Product from "../../../../models/products";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

export async function POST(req) {
  try {
    const currentUser = await getCurrentUser();
    await connectMongoDB();
    const { barcode } = await req.json();
    console.log(barcode);

    // search for product without variant
    const productWithoutVariants = await Product.findOne({
      manageVariants: false,
      sku: barcode,
      client: currentUser.client,
    });

    if (productWithoutVariants) {
      return NextResponse.json({
        price: productWithoutVariants.price,
        title: productWithoutVariants.title,
        itemType: "product",
        quantity: 1,
        sku: productWithoutVariants.sku,
        id: productWithoutVariants._id,
        image: productWithoutVariants.images[0],
        itemInfo: "",
        options: [],
      });
    }
    // search for product with variant
    const productWithVariants = await Product.findOne({
      manageVariants: true,
      client: currentUser.client,
      "productVariants.sku": barcode,
    });

    if (productWithVariants) {
      const matchingVariant = productWithVariants.productVariants.find(
        (variant) => variant.sku === barcode
      );
      if (matchingVariant) {
        // Extract options by mapping variant options to the product's option names
        const options = matchingVariant.variantOptions.map(
          (optionValue, index) => {
            // Get the corresponding option name from productOptions
            const optionName =
              productWithVariants.productOptions[index]?.optionName || "";
            return {
              optionName,
              optionValue,
            };
          }
        );

        return NextResponse.json({
          price: matchingVariant.price,
          title: productWithVariants.title,
          itemType: "product",
          quantity: 1,
          id: matchingVariant.id,
          sku: matchingVariant.sku,
          image: productWithVariants.images[0],
          itemInfo: "",
          options,
        });
      }
    }

    return NextResponse.json(
      { message: "No matching product found" },
      { status: 404 }
    );
  } catch (err) {
    console.error("Error searching for product:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import React, { useEffect, useState } from "react";
import { Checkbox } from "../../ui/checkbox";
import Images from "./Images";
import ProductInfo from "./ProductInfo";
import Pricing from "./Pricing";
import ProductOptions from "./ProductOptions";
import InventoryAndShipping from "./InventoryAndShipping";
import SerialKeysManagement from "./SerialKeysManagement";
import ManageVariants from "./ManageVariants";
import {
  AdditionalInfoItem,
  ProductOptionsItem,
  ProductVariantsItem,
} from "../../../../types/addProductComponent";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import { createVariants } from "../createVariant";
import { SerialKey, warehouseInventory } from "../../../../types/product";
import SectionComponent from "@/components/SectionComponent";
import StoreDisplayOrderField from "../StoreDisplayOrderField";

const AddProductComponent = ({
  useWarehouseInventory,
  formattedWarehouses,
}: {
  useWarehouseInventory: boolean;
  formattedWarehouses: warehouseInventory[];
}) => {
  const [title, setTitle] = useState("");
  const [chineseTitle, setChineseTitle] = useState("");
  const [showInOnlineStore, setShowInOnlineStore] = useState(true);
  const [storeDisplayOrder, setStoreDisplayOrder] = useState<number | null>(null);
  const [description, setDescription] = useState("");
  const [chineseDescription, setChineseDescription] = useState("");
  const [price, setPrice] = useState(0);
  const [costOfGood, setCostOfGood] = useState(0);
  const [onSale, setOnSale] = useState(false);
  const [onSalePrice, setOnSalePrice] = useState(price);

  const [additionalInfo, setAdditionalInfo] = useState<AdditionalInfoItem[]>(
    []
  );

  const [productOptions, setProductOptions] = useState<ProductOptionsItem[]>(
    []
  );
  const [productVariants, setProductVariants] = useState<ProductVariantsItem[]>(
    []
  );
  const [manageVariants, setManageVariants] = useState(false);
  const [variantTrackInventory, setVariantTrackInventory] = useState(true);

  const [requiresSerialKeys, setRequiresSerialKeys] = useState(false);
  const [serialKeys, setSerialKeys] = useState<SerialKey[]>([]);

  const [trackInventory, setTrackInventory] = useState(true);
  const [inStock, setInStock] = useState(true);
  const [inventory, setInventory] = useState(0);
  const [sku, setSku] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  const [warehousesInventory, setWarehousesInventory] =
    useState<warehouseInventory[]>(formattedWarehouses);

  console.log(productVariants);

  const [uploadedImages, setUploadedImages] = useState<
    Array<{ url: string; tempFileName: string }>
  >([]);

  useEffect(() => {
    // Set the mounted state to true after the first render
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && productOptions.length > 0) {
      createVariants(
        productOptions,
        productVariants,
        setProductVariants,
        formattedWarehouses,
        price
      );
    }
  }, [productOptions]);

  const router = useRouter();

  const handleImageUpload = (imageUrl: string, tempFileName: string) => {
    setUploadedImages((prev) => [...prev, { url: imageUrl, tempFileName }]);
  };

  const handleImageDelete = (tempFileName: string) => {
    setUploadedImages((prev) =>
      prev.filter((img) => img.tempFileName !== tempFileName)
    );
  };

  const saveProduct = async () => {
    try {
      // Prepare product data
      const productData = {
        showInStore: showInOnlineStore,
        storeDisplayOrder: showInOnlineStore ? storeDisplayOrder : null,
        // Don't include images here, we'll add them after finalizing
        title,
        chineseTitle,
        description,
        chineseDescription,
        additionalInfo,
        price,
        onSale,
        onSalePrice,
        costOfGood,
        productOptions,
        productVariants,
        manageVariants,
        variantTrackInventory,
        inStock,
        inventory: requiresSerialKeys ? serialKeys.filter(k => !k.isAssigned).length : inventory,
        trackInventory: requiresSerialKeys ? true : trackInventory,
        sku,
        warehouseInventory: warehousesInventory,
        requiresSerialKeys,
        serialKeys: requiresSerialKeys ? serialKeys : [],
      };

      // Save product data
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });

      if (response.ok) {
        const savedProduct = await response.json();

        // Finalize images
        const finalizedImages = await Promise.all(
          uploadedImages.map(async (img) => {
            const finalizeResponse = await fetch(
              `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/products/images`,
              {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  tempFileName: img.tempFileName,
                  newFileName: img.tempFileName.replace("temp_", ""),
                  productId: savedProduct.id,
                }),
              }
            );
            if (finalizeResponse.ok) {
              const data = await finalizeResponse.json();
              // Extract just the filename from the finalImageUrl
              return data.finalImageUrl.split("/").pop();
            }
            throw new Error("Failed to finalize image");
          })
        );

        // Update the product with finalized image filenames
        const updateResponse = await fetch(
          `/api/products/${savedProduct.id}/images`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ images: finalizedImages }),
          }
        );

        if (updateResponse.ok) {
          // Handle successful save
          router.push("/product");
          toast({
            title: `"${title}" was saved`,
          });
          console.log("Product saved with images:", finalizedImages);
        } else {
          throw new Error("Failed to update product with finalized images");
        }
      } else {
        // Handle error response
        const errorData = await response.json();
        console.error("Failed to save product:", errorData);
        toast({
          title: "Error saving product",
          description: errorData.message || "An unknown error occurred",
          variant: "destructive",
        });
      }
    } catch (error: unknown) {
      // Handle unexpected errors
      console.error("Error saving product:", error);
      let errorMessage = "An unexpected error occurred";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      toast({
        title: "Error saving product",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  return (
    <SectionComponent>
      <BreadCrumbComponent
        rootLink={"/product"}
        rootTitle="Product"
        pageTitle="Add Product"
      />
      <div className="flex justify-between gap-2">
        <Input
          className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100"
          value={title}
          placeholder="I am a product"
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="flex gap-2">
          <Button variant={"outline"} onClick={() => router.push("/product")}>
            Cancel
          </Button>
          <Button onClick={saveProduct}>Save</Button>
        </div>
      </div>
      <div className="mt-10 bg-white rounded-lg p-8">
        <div className="flex gap-3">
          <Checkbox
            className="rounded-[4px] mt-[4px]"
            checked={showInOnlineStore}
            onCheckedChange={() => setShowInOnlineStore((prev) => !prev)}
          />
          <label
            onClick={() => setShowInOnlineStore((prev) => !prev)}
            className="cursor-pointer"
          >
            Show in online store
          </label>
        </div>

        <StoreDisplayOrderField
          value={storeDisplayOrder}
          onChange={setStoreDisplayOrder}
          disabled={!showInOnlineStore}
        />

        <div className="flex gap-3 mt-4">
          <Checkbox
            className="rounded-[4px] mt-[4px]"
            checked={requiresSerialKeys}
            onCheckedChange={() => setRequiresSerialKeys((prev) => !prev)}
          />
          <label
            onClick={() => setRequiresSerialKeys((prev) => !prev)}
            className="cursor-pointer"
          >
            Product uses serial keys
          </label>
        </div>
      </div>
      <Images
        onImageUpload={handleImageUpload}
        onImageDelete={handleImageDelete}
      />
      <ProductInfo
        title={title}
        chineseTitle={chineseTitle}
        setChineseTitle={setChineseTitle}
        setTitle={setTitle}
        setChineseDescription={setChineseDescription}
        description={description}
        chineseDescription={chineseDescription}
        setDescription={setDescription}
        additionalInfo={additionalInfo}
        setAdditionalInfo={setAdditionalInfo}
      />
      <Pricing
        price={price}
        setPrice={setPrice}
        costOfGood={costOfGood}
        setCostOfGood={setCostOfGood}
        onSale={onSale}
        setOnSale={setOnSale}
        salePrice={onSalePrice}
        setSalePrice={setOnSalePrice}
      />
      {/* <ProductOptions
        productOptions={productOptions}
        setProductOptions={setProductOptions}
        manageVariants={manageVariants}
        setManageVariants={setManageVariants}
        productVariants={productVariants}
        setProductVariants={setProductVariants}
      /> */}
      {manageVariants && (
        <ManageVariants
          productOptions={productOptions}
          productVariants={productVariants}
          setProductVariants={setProductVariants}
          variantTrackInventory={variantTrackInventory}
          setVariantTrackInventory={setVariantTrackInventory}
          useWarehouseInventory={useWarehouseInventory}
        />
      )}
      {!manageVariants && requiresSerialKeys && (
        <SerialKeysManagement
          serialKeys={serialKeys}
          setSerialKeys={setSerialKeys}
          sku={sku}
          setSku={setSku}
        />
      )}
      {!manageVariants && !requiresSerialKeys && (
        <InventoryAndShipping
          trackInventory={trackInventory}
          setTrackInventory={setTrackInventory}
          inStock={inStock}
          setInStock={setInStock}
          inventory={inventory}
          setInventory={setInventory}
          sku={sku}
          setSku={setSku}
          useWarehouseInventory={useWarehouseInventory}
          warehousesInventory={warehousesInventory}
          setWarehousesInventory={setWarehousesInventory}
        />
      )}
      <hr className="mt-16" />
      <div className="flex justify-end pt-6">
        <div className="flex gap-5">
          <Button
            className="rounded-3xl px-8 text-lg"
            variant={"outline"}
            onClick={() => router.push("/product")}
          >
            Cancel
          </Button>
          <Button className="rounded-3xl px-8 text-lg" onClick={saveProduct}>
            Save
          </Button>
        </div>
      </div>
    </SectionComponent>
  );
};

export default AddProductComponent;

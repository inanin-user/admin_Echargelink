"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "../../ui/checkbox";
import Images from "../addProduct/Images";
import ProductInfo from "../addProduct/ProductInfo";
import Pricing from "../addProduct/Pricing";
import ProductOptions from "../addProduct/ProductOptions";
import InventoryAndShipping from "../addProduct/InventoryAndShipping";
import ManageVariants from "../addProduct/ManageVariants";
import {
  AdditionalInfoItem,
  ProductOptionsItem,
  ProductVariantsItem,
} from "../../../../types/addProductComponent";
import { useRouter } from "next/navigation";
import { toast } from "@/hooks/use-toast";
import { Product, SerialKey, warehouseInventory } from "../../../../types/product";
import { createVariants } from "../createVariant";
import SectionComponent from "@/components/SectionComponent";
import SerialKeysManagement from "../addProduct/SerialKeysManagement";
import StoreDisplayOrderField from "../StoreDisplayOrderField";

interface ProductFormProps {
  initialData: Product | null;
  mode: "add" | "edit";
  productId: string;
  useWarehouseInventory: boolean;
  formattedWarehouses: warehouseInventory[];
}
interface ProductData {
  _id: string;
  showInStore: boolean;
  title: string;
  description: string;
  additionalInfo: AdditionalInfoItem[];
  price: number;
  onSale: boolean;
  onSalePrice: number;
  costOfGood: number;
  productOptions: ProductOptionsItem[];
  productVariants: ProductVariantsItem[];
  manageVariants: boolean;
  variantTrackInventory: boolean;
  inStock: boolean;
  inventory: number;
  trackInventory: boolean;
  sku: string;
  images: string[];
  warehouseInventory?: warehouseInventory[];
}


const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  mode,
  useWarehouseInventory,
  formattedWarehouses,
  productId,
}) => {
  const [title, setTitle] = useState(initialData?.title || "I'm a Product");
  const [chineseTitle, setChineseTitle] = useState(
    initialData?.chineseTitle || ""
  );
  const [showInOnlineStore, setShowInOnlineStore] = useState(
    initialData?.showInStore ?? true
  );
  const [storeDisplayOrder, setStoreDisplayOrder] = useState<number | null>(
    initialData?.storeDisplayOrder ?? null
  );
  const [description, setDescription] = useState(
    initialData?.description || ""
  );
  const [chineseDescription, setChineseDescription] = useState(
    initialData?.chineseDescription || ""
  );

  const [price, setPrice] = useState(initialData?.price || 0);
  const [costOfGood, setCostOfGood] = useState(initialData?.costOfGood || 0);
  const [onSale, setOnSale] = useState(initialData?.onSale || false);
  const [onSalePrice, setOnSalePrice] = useState(
    initialData?.onSalePrice || price
  );

  const [additionalInfo, setAdditionalInfo] = useState<AdditionalInfoItem[]>(
    initialData?.additionalInfo || []
  );

  const [productOptions, setProductOptions] = useState<ProductOptionsItem[]>(
    initialData?.productOptions || []
  );
  const [productVariants, setProductVariants] = useState<ProductVariantsItem[]>(
    initialData?.productVariants || []
  );

  const [manageVariants, setManageVariants] = useState(
    initialData?.manageVariants || false
  );
  const [variantTrackInventory, setVariantTrackInventory] = useState(
    initialData?.variantTrackInventory || false
  );
  const [trackInventory, setTrackInventory] = useState(
    initialData?.trackInventory || false
  );

  const [requiresSerialKeys, setRequiresSerialKeys] = useState(
    initialData?.requiresSerialKeys || false
  );
  const [serialKeys, setSerialKeys] = useState<SerialKey[]>(
    initialData?.serialKeys || []
  );

  const [inStock, setInStock] = useState(initialData?.inStock ?? true);
  const [inventory, setInventory] = useState(initialData?.inventory || 0);
  const [sku, setSku] = useState(initialData?.sku || "");

  const [warehousesInventory, setWarehousesInventory] = useState<
    warehouseInventory[]
  >(initialData?.warehouseInventory || []);

  const [isMounted, setIsMounted] = useState(false);

  const [uploadedImages, setUploadedImages] = useState<
    Array<{ url: string; fileName: string }>
  >(
    initialData?.images?.map((img: string) => ({
      url: `/uploads/${img}`,
      fileName: img,
    })) || []
  );

  console.log(requiresSerialKeys);
  const router = useRouter();

  const handleImageUpload = (imageUrl: string, fileName: string) => {
    setUploadedImages((prev) => [...prev, { url: imageUrl, fileName }]);
  };

  const handleImageDelete = (fileName: string) => {
    setUploadedImages((prev) =>
      prev.filter((img) => img.fileName !== fileName)
    );
  };
  console.log(warehousesInventory);

  const handleSubmit = async () => {
    try {
      const productData = {
        _id: initialData?._id || "",
        showInStore: showInOnlineStore,
        storeDisplayOrder: showInOnlineStore ? storeDisplayOrder : null,
        title,
        chineseTitle,
        chineseDescription,
        description,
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
        inventory: requiresSerialKeys ? serialKeys.filter(key => !key.isAssigned).length : inventory,
        trackInventory: requiresSerialKeys ? true : trackInventory,
        sku,
        images: uploadedImages.map((img) => img.fileName),
        warehouseInventory: warehousesInventory,
        requiresSerialKeys,
        serialKeys: requiresSerialKeys ? serialKeys : [],
      };

      const response = await fetch(`/api/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });

      if (response.ok) {
        router.push("/product");
        toast({
          title: `"${productData.title}" was updated`,
        });
      } else {
        // Handle error response
        const errorData = await response.json();
        console.error("Failed to update product:", errorData);
        toast({
          title: "Error updating product",
          description: errorData.message || "An unknown error occurred",
          variant: "destructive",
        });
      }
    } catch (error: unknown) {
      // Handle unexpected errors
      console.error(
        `Error ${mode === "edit" ? "updating" : "saving"} product:`,
        error
      );
    }
  };

  const sumInventory = (items: warehouseInventory[] | ProductVariantsItem[]) =>
    items.reduce((acc, item) => acc + (item.inventory || 0), 0);

  const sumWarehouseInventory = (variants: ProductVariantsItem[]) =>
    variants.reduce(
      (acc, variant) => acc + sumInventory(variant.warehouseInventory),
      0
    );

  let totalInventory = 0;

  if (useWarehouseInventory) {
    totalInventory = manageVariants
      ? sumWarehouseInventory(productVariants)
      : sumInventory(warehousesInventory);
  } else {
    totalInventory = manageVariants
      ? sumInventory(productVariants)
      : inventory || 0;
  }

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

  return (
    <SectionComponent>
      <div className="flex justify-between gap-2">
        <div>
          <Input
            className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <p className="ml-3 mt-3">Total inventory: {totalInventory}</p>
        </div>
        <div className="flex gap-2">
          <Button variant={"outline"} onClick={() => router.push("/product")}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {mode === "edit" ? "Update" : "Save"}
          </Button>
        </div>
      </div>
      <div className="mt-10 bg-white rounded-lg p-8">
        <div className="flex gap-3">
          <Checkbox
            className="rounded-[4px] mt-[4px]"
            checked={showInOnlineStore}
            onCheckedChange={() =>
              setShowInOnlineStore((prev: boolean) => !prev)
            }
          />
          <label
            onClick={() => setShowInOnlineStore((prev: boolean) => !prev)}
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
        productId={mode === "edit" ? initialData?._id : undefined}
        onImageUpload={handleImageUpload}
        onImageDelete={handleImageDelete}
        initialImages={uploadedImages}
      />
      <ProductInfo
        title={title}
        chineseTitle={chineseTitle}
        chineseDescription={chineseDescription}
        setChineseTitle={setChineseTitle}
        setChineseDescription={setChineseDescription}
        setTitle={setTitle}
        description={description}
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
          warehousesInventory={warehousesInventory}
          setWarehousesInventory={setWarehousesInventory}
          useWarehouseInventory={useWarehouseInventory}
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
          <Button className="rounded-3xl px-8 text-lg" onClick={handleSubmit}>
            {mode === "edit" ? "Update" : "Save"}
          </Button>
        </div>
      </div>
    </SectionComponent>
  );
};

export default ProductForm;

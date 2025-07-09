"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import ProductForm from "./ProductForm";
import { fetchProduct } from "../../../lib/api";
import { Product, warehouseInventory } from "../../../../types/product";

const EditProductComponent = ({
  productId,
  useWarehouseInventory,
  formattedWarehouses,
}: {
  productId: string;
  useWarehouseInventory: false;
  formattedWarehouses: warehouseInventory[];
}) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const fetchedProduct = await fetchProduct(productId);
        setProduct(fetchedProduct);
      } catch (error) {
        console.error("Error fetching product:", error);
        toast({
          title: "Error",
          description: "Failed to load product",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadProduct();
  }, [productId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[100vh]">
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <ProductForm
      initialData={product}
      mode="edit"
      productId={productId}
      useWarehouseInventory={useWarehouseInventory}
      formattedWarehouses={formattedWarehouses}
    />
  );
};

export default EditProductComponent;

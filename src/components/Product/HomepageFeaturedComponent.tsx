"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "../../../types/product";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "@/hooks/use-toast";
import BoxComponent from "../BoxComponent";
import { SkeletonTable } from "./SkeletonTable";
import {
  HOMEPAGE_ORDER_LABELS,
  HOMEPAGE_SLOTS,
} from "@/lib/homepageOrder";
import { BsChevronDown } from "react-icons/bs";
import { HiOutlineTrash } from "react-icons/hi";
import { MdOutlineStorefront } from "react-icons/md";

function getProductImage(product: Product) {
  if (product.images.length > 0) {
    return `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${product.images[0]}`;
  }
  return "/product.png";
}

function ProductSlotPicker({
  products,
  selectedProduct,
  assignedProductIds,
  onSelect,
  disabled,
}: {
  products: Product[];
  selectedProduct: Product | null;
  assignedProductIds: Set<string>;
  onSelect: (productId: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);

  const availableProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          product._id === selectedProduct?._id ||
          !assignedProductIds.has(product._id)
      ),
    [products, selectedProduct, assignedProductIds]
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className="w-full justify-between font-normal h-auto min-h-11 py-2"
        >
          {selectedProduct ? (
            <span className="flex items-center gap-3 text-left">
              <Image
                src={getProductImage(selectedProduct)}
                width={36}
                height={36}
                alt={selectedProduct.title}
                className="rounded-md object-cover shrink-0"
              />
              <span className="min-w-0">
                <span className="block truncate">{selectedProduct.title}</span>
                <span className="block text-xs text-gray-500 truncate">
                  {selectedProduct.sku}
                </span>
              </span>
            </span>
          ) : (
            <span className="text-gray-500">Select a product...</span>
          )}
          <BsChevronDown className="shrink-0 ml-2" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[min(420px,calc(100vw-2rem))] p-0"
        align="start"
      >
        <Command>
          <CommandInput placeholder="Search by name or SKU..." />
          <CommandList>
            <CommandEmpty>No products found.</CommandEmpty>
            <CommandGroup>
              {availableProducts.map((product) => (
                <CommandItem
                  key={product._id}
                  value={`${product.title} ${product.sku}`}
                  className="cursor-pointer"
                  onSelect={() => {
                    onSelect(product._id);
                    setOpen(false);
                  }}
                >
                  <Image
                    src={getProductImage(product)}
                    width={32}
                    height={32}
                    alt={product.title}
                    className="rounded-md object-cover shrink-0"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{product.title}</span>
                    <span className="block text-xs text-gray-500 truncate">
                      {product.sku}
                      {!product.showInStore ? " · Hidden from store" : ""}
                    </span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export default function HomepageFeaturedComponent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savingSlot, setSavingSlot] = useState<number | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/allProducts");
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        const result = await response.json();
        setProducts(result.products);
      } catch (error) {
        console.error("Error fetching products:", error);
        toast({
          title: "Error fetching products",
          description: "Failed to load products. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const slotProducts = useMemo(() => {
    const slots: Record<number, Product | null> = {
      1: null,
      2: null,
      3: null,
      4: null,
      5: null,
    };

    products.forEach((product) => {
      if (
        product.storeDisplayOrder &&
        product.storeDisplayOrder >= 1 &&
        product.storeDisplayOrder <= 5
      ) {
        slots[product.storeDisplayOrder] = product;
      }
    });

    return slots;
  }, [products]);

  const assignedProductIds = useMemo(() => {
    const ids = new Set<string>();
    HOMEPAGE_SLOTS.forEach((order) => {
      const product = slotProducts[order];
      if (product) {
        ids.add(product._id);
      }
    });
    return ids;
  }, [slotProducts]);

  const saveSlot = async (
    order: number,
    productId: string,
    storeDisplayOrder: number | null
  ) => {
    setSavingSlot(order);
    try {
      const response = await fetch(
        `/api/products/${productId}/store-display-order`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ storeDisplayOrder }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update homepage order");
      }

      const { product } = await response.json();
      setProducts((prevData) =>
        prevData.map((item) => {
          if (item._id === productId) {
            return {
              ...item,
              storeDisplayOrder: product.storeDisplayOrder,
              showInStore: product.showInStore,
            };
          }

          if (
            storeDisplayOrder &&
            item.storeDisplayOrder === storeDisplayOrder &&
            item._id !== productId
          ) {
            return { ...item, storeDisplayOrder: null };
          }

          return item;
        })
      );

      toast({
        title: storeDisplayOrder
          ? `Homepage #${order} updated`
          : `Removed from homepage #${order}`,
      });
    } catch (error) {
      console.error("Error updating homepage order:", error);
      toast({
        title: "Error updating homepage order",
        variant: "destructive",
      });
    } finally {
      setSavingSlot(null);
    }
  };

  const assignProduct = (order: number, productId: string) => {
    saveSlot(order, productId, order);
  };

  const clearSlot = (order: number) => {
    const current = slotProducts[order];
    if (!current) {
      return;
    }

    saveSlot(order, current._id, null);
  };

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
            Homepage Featured Products
          </h1>
          <p className="mt-2 text-gray-600">
            Choose up to 5 products to show in the featured section on your
            store homepage.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/product">Back to Products</Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <BoxComponent>
          <div className="flex items-center gap-2 text-gray-600 mb-6">
            <MdOutlineStorefront className="text-xl" />
            <p className="text-sm">
              Assign one product per slot. Selecting a product already used in
              another slot will move it here.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {HOMEPAGE_SLOTS.map((order) => {
              const selectedProduct = slotProducts[order];
              const isSaving = savingSlot === order;

              return (
                <div
                  key={order}
                  className="grid gap-4 rounded-lg border border-gray-200 p-4 md:grid-cols-[88px_1fr_auto] md:items-center"
                >
                  <div className="flex items-center gap-3 md:flex-col md:items-start">
                    <span className="inline-flex h-10 min-w-10 items-center justify-center rounded-full bg-red-50 px-3 text-sm font-semibold text-red-600">
                      {HOMEPAGE_ORDER_LABELS[order]}
                    </span>
                    <span className="text-sm text-gray-500 md:hidden">
                      Homepage position
                    </span>
                  </div>

                  <ProductSlotPicker
                    products={products}
                    selectedProduct={selectedProduct}
                    assignedProductIds={assignedProductIds}
                    onSelect={(productId) => assignProduct(order, productId)}
                    disabled={isSaving}
                  />

                  <Button
                    variant="outline"
                    className="rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
                    disabled={!selectedProduct || isSaving}
                    onClick={() => clearSlot(order)}
                  >
                    <HiOutlineTrash className="text-lg" />
                  </Button>
                </div>
              );
            })}
          </div>
        </BoxComponent>
      )}
    </>
  );
}

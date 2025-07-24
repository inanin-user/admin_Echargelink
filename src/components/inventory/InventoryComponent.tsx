"use client";
import React, { useEffect, useState } from "react";
import { SkeletonTable } from "./SkeletonTable";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Product } from "../../../types/inventory";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { warehouseInventory } from "../../../types/product";
import SectionComponent from "../SectionComponent";
import BoxComponent from "../BoxComponent";

const InventoryComponent = ({
  useWarehouseInventory,
}: {
  useWarehouseInventory: boolean;
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchInventory();
  }, []);

  console.log(products);

  const multiColumnFilterFn: FilterFn<Product> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.title} ${row.original.sku}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const fetchInventory = async () => {
    try {
      const response = await fetch("/api/inventory", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.ok) {
        const data = await response.json();
        const flattenedProducts = data.products.flatMap((product: Product) => {
          if (product.manageVariants) {
            return product.productVariants.map((variant) => ({
              ...product,
              id: variant.id,
              title: product.title,
              variantOptions: variant.variantOptions,
              inventory: variant.inventory,
              inStock: variant.inStock,
              variantTrackInventory: product.variantTrackInventory,
              warehouseInventory: variant.warehouseInventory,
            }));
          }
          // For products without variants, return them as is
          return [{ ...product, id: product._id }];
        });
        setProducts(flattenedProducts);
      }
    } catch (error) {
      console.error("Failed to fetch inventory:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: "images",
      header: "",
      cell: ({ row }) => {
        if (row.original.images?.length > 0) {
          return (
            <div className="w-12 h-12 overflow-hidden rounded-md">
              <Image
                src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${row.original.images[0]}`}
                width={50}
                height={50}
                alt={`${row.original.images[0]}`}
                className="w-full h-full object-cover"
              />
            </div>
          );
        }
        return (
          <div className="w-12 h-12 overflow-hidden rounded-md">
            <Image
              src={`/product.png`}
              width={50}
              height={50}
              alt={`${row.original.images[0]}`}
              className="w-full h-full object-cover"
            />
          </div>
        );
      },
    },
    {
      accessorKey: "sku",
      header: "SKU",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        return row.getValue("sku");
      },
    },
    {
      accessorKey: "title",
      header: "Name",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const product = row.original;
        const baseTitle = product.title;
        const variantOptions = product.manageVariants
          ? product.variantOptions && product.variantOptions.join(" | ")
          : ""; // Join variant options as needed

        return (
          <div>
            <h3>{baseTitle}</h3>
            {product.manageVariants && (
              <p className="text-gray-500">{variantOptions}</p>
            )}
          </div>
        );
      },
    },

    {
      accessorKey: "inventory",
      header: "Inventory",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const product = row.original;
        const [inventory, setInventory] = useState(product.inventory);
        const [warehouseInventory, setWarehouseInventory] = useState<
          warehouseInventory[]
        >(product.warehouseInventory);

        let endPoint = "";
        if (useWarehouseInventory) {
          endPoint = product.manageVariants
            ? `variant/${product.id}/warehouse`
            : `${product.id}/warehouse`;
        } else {
          endPoint = product.manageVariants
            ? `variant/${product.id}`
            : `${product.id}`;
        }

        const updateInventory = async () => {
          if (warehouseInventory.some((item) => isNaN(item.inventory))) {
            return;
          }

          try {
            const response = await fetch(`/api/inventory/${endPoint}`, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                [useWarehouseInventory ? "warehouseInventory" : "inventory"]:
                  useWarehouseInventory ? warehouseInventory : inventory,
              }),
            });
            // Optionally refresh data or handle success
            if (response.ok) {
              fetchInventory();
              toast({
                title: "Inventory updated successfully",
              });
            }
          } catch (error) {
            console.error("Failed to update variant inventory:", error);
            toast({
              title: "Error updating inventory",
              variant: "destructive",
            });
          }
        };

        const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
          if (e.key === "Enter") {
            updateInventory();
          }
        };

        const handleBlur = () => {
          updateInventory();
        };

        if (product.requiresSerialKeys) {
          const availableKeysCount = product.serialKeys?.filter(key => !key.isAssigned).length || 0;
          const totalKeysCount = product.serialKeys?.length || 0;
          
          return (
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-medium">{availableKeysCount}/{totalKeysCount}</span>
                <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">Serial Keys</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {availableKeysCount} available of {totalKeysCount} total
              </p>
            </div>
          );
        }

        if (
          (product.manageVariants && product.variantTrackInventory) ||
          (!product.manageVariants && product.trackInventory)
        ) {
          if (useWarehouseInventory) {
            return (
              <div className="flex flex-col gap-2">
                {product.warehouseInventory.map((warehouse, index) => (
                  <div
                    className="flex items-center"
                    key={warehouse.warehouseCode}
                  >
                    <h4 className="w-[100px]">{warehouse.warehouseCode}</h4>
                    <Input
                      value={warehouse.inventory}
                      className="w-[180px]"
                      type="number"
                      min={0}
                      onChange={(e) => {
                        const value = e.target.value;
                        const newInventory = [...warehouseInventory];
                        newInventory[index].inventory = parseInt(value, 10);
                        setWarehouseInventory(newInventory);
                      }}
                      onKeyDown={handleKeyDown}
                      onBlur={handleBlur}
                    />
                  </div>
                ))}
              </div>
            );
          }
          return (
            <Input
              value={inventory}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                const value = e.target.value;
                const newInventory = parseInt(value, 10);
                setInventory(newInventory);
              }}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              min={0}
              type="number"
            />
          );
        } else {
          if (useWarehouseInventory) {
            return (
              <div className="flex flex-col gap-2">
                {warehouseInventory.map((warehouse, index) => (
                  <div
                    className="flex items-center"
                    key={warehouse.warehouseCode}
                  >
                    <h4 className="mt-[9px] w-[100px]">
                      {warehouse.warehouseCode}
                    </h4>
                    <Select
                      value={warehouse.inStock ? "In Stock" : "Out of Stock"}
                      onValueChange={async (value) => {
                        const updatedStockStatus = value === "In Stock";

                        const newInventory = [...warehouseInventory];
                        newInventory[index].inStock = updatedStockStatus;
                        setWarehouseInventory(newInventory);

                        try {
                          const response = await fetch(
                            `/api/inventory/${endPoint}`,
                            {
                              method: "PATCH",
                              headers: {
                                "Content-Type": "application/json",
                              },
                              body: JSON.stringify({
                                warehouseInventory: newInventory,
                              }),
                            }
                          );
                          // Optionally refresh data
                          if (response.ok) {
                            fetchInventory();
                            toast({
                              title: "Inventory status updated successfully",
                            });
                          }
                        } catch (error) {
                          console.error(
                            "Failed to update variant stock status:",
                            error
                          );
                          toast({
                            title: "Error updating stock status",
                            variant: "destructive",
                          });
                        }
                      }}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="In Stock">In Stock</SelectItem>
                        <SelectItem value="Out of Stock">
                          Out of Stock
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            );
          }
          return (
            <Select
              value={product.inStock ? "In Stock" : "Out of Stock"}
              onValueChange={async (value) => {
                const updatedStockStatus = value === "In Stock";
                try {
                  const response = await fetch(`/api/inventory/${endPoint}`, {
                    method: "PATCH",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ inStock: updatedStockStatus }),
                  });
                  // Optionally refresh data
                  if (response.ok) {
                    fetchInventory();
                    toast({
                      title: "Inventory status updated successfully",
                    });
                  }
                } catch (error) {
                  console.error(
                    "Failed to update variant stock status:",
                    error
                  );
                  toast({
                    title: "Error updating stock status",
                    variant: "destructive",
                  });
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="In Stock">In Stock</SelectItem>
                <SelectItem value="Out of Stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          );
        }
      },
    },
  ];

  return (
    <SectionComponent>
      <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
        Inventory <span className="text-gray-500">{products.length}</span>
      </h1>
      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <BoxComponent>
          <DataTable columns={columns} data={products} />
        </BoxComponent>
      )}
    </SectionComponent>
  );
};

export default InventoryComponent;

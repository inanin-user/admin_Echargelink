"use client";
import React, { useEffect, useState } from "react";
import { Product, warehouseInventory } from "../../../types/product";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { HiOutlineTrash } from "react-icons/hi";
import { MdOutlineEdit } from "react-icons/md";
import Image from "next/image";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BsEye, BsEyeSlash } from "react-icons/bs";
import { GripVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SkeletonTable } from "./SkeletonTable";
import AddProductButton from "./AddProductButton";
import { ProductVariantsItem } from "../../../types/addProductComponent";
import BoxComponent from "../BoxComponent";

type PendingOrder = {
  product: Product;
  oldPosition: number;
  newPosition: number;
  reorderedData: Product[];
};

const sortProductsBySortOrder = (products: Product[]) => {
  return [...products].sort((a, b) => {
    const aOrder = a.sortOrder ?? Number.MAX_SAFE_INTEGER;
    const bOrder = b.sortOrder ?? Number.MAX_SAFE_INTEGER;
    if (aOrder !== bOrder) {
      return aOrder - bOrder;
    }
    return 0;
  });
};

const ProductList = ({
  useWarehouseInventory,
}: {
  useWarehouseInventory: boolean;
}) => {
  const [data, setData] = useState<Product[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [pendingOrder, setPendingOrder] = useState<PendingOrder | null>(null);
  const [isReordering, setIsReordering] = useState(false);

  const hiddenProductsCount = data.filter(
    (product) => !product.showInStore
  ).length;

  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/allProducts");
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        const result = await response.json();
        setData(sortProductsBySortOrder(result.products));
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

  const toggleVisibility = async (
    productId: string,
    currentVisibility: boolean
  ) => {
    try {
    const showInStore = !currentVisibility;

    const response = await fetch(`/api/products/${productId}/visibility`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ showInStore }),
    });

    if (response.ok) {
      setData((prevData) =>
        prevData.map((product) =>
          product._id === productId
            ? {
                ...product,
                showInStore,
                storeDisplayOrder: showInStore ? product.storeDisplayOrder : null,
              }
            : product
        )
      );
        toast({
          title: `Product visibility ${
            !currentVisibility ? "enabled" : "disabled"
          }`,
        });
      } else {
        throw new Error("Failed to update product visibility");
      }
    } catch (error) {
      console.error("Error updating product visibility:", error);
      toast({
        title: "Error updating product visibility",
        variant: "destructive",
      });
    }
  };

  const multiColumnFilterFn: FilterFn<Product> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.title} ${row.original.sku} ${row.original.price}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLButtonElement>,
    product: Product
  ) => {
    setDraggedId(product._id);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(product._id));
  };

  const handleDragOver = (event: React.DragEvent<HTMLTableRowElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (
    event: React.DragEvent<HTMLTableRowElement>,
    targetProduct: Product
  ) => {
    event.preventDefault();

    const sourceId =
      event.dataTransfer.getData("text/plain") || draggedId || "";

    if (!sourceId || sourceId === targetProduct._id) return;

    const oldIndex = data.findIndex((item) => item._id === sourceId);
    const newIndex = data.findIndex((item) => item._id === targetProduct._id);

    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = [...data];
    const [movedItem] = reordered.splice(oldIndex, 1);
    reordered.splice(newIndex, 0, movedItem);

    setPendingOrder({
      product: movedItem,
      oldPosition: oldIndex + 1,
      newPosition: newIndex + 1,
      reorderedData: reordered,
    });

    setDraggedId(null);
  };

  const handleReorder = (reorderedData: Product[]) => {
    setData(
      reorderedData.map((product, index) => ({
        ...product,
        sortOrder: index + 1,
      }))
    );
  };

  const handleConfirmOrder = async () => {
    if (!pendingOrder) return;

    setIsReordering(true);
    try {
      const orderedIds = pendingOrder.reorderedData.map((product) => product._id);
      const response = await fetch("/api/products/reorder", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderedIds }),
      });

      if (!response.ok) {
        throw new Error("Failed to update product order");
      }

      handleReorder(pendingOrder.reorderedData);
      toast({
        title: "Product order updated",
      });
      setPendingOrder(null);
    } catch (error) {
      console.error("Error updating product order:", error);
      toast({
        title: "Error updating product order",
        description: "Failed to save the new order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsReordering(false);
    }
  };

  const columns: ColumnDef<Product>[] = [
    {
      id: "reorder",
      header: "",
      cell: ({ row }) => (
        <button
          type="button"
          draggable
          onDragStart={(event) => handleDragStart(event, row.original)}
          onDragEnd={() => setDraggedId(null)}
          className="cursor-grab active:cursor-grabbing p-2 text-gray-500"
          title="Drag to reorder"
        >
          <GripVertical size={18} />
        </button>
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          className="rounded-[5px]"
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          className="rounded-[5px]"
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "images",
      header: "",
      cell: ({ row }) => {
        if (row.original.images.length > 0) {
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
              alt={`product`}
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
        return row.original.sku;
      },
    },
    {
      accessorKey: "title",
      header: "Name",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const title: string = row.getValue("title");
        return (
          <>
            <div>{title}</div>
            {row.original.manageVariants && (
              <div className="text-gray-500 mt-1">
                {row.original.productVariants.length} Variants
              </div>
            )}
          </>
        );
      },
    },
    {
      accessorKey: "price",
      header: "Price",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const product = row.original;
        if (product.onSale && product.onSalePrice) {
          return (
            <div>
              <span>${product.onSalePrice}</span>
              <span className="ml-2 text-gray-500 line-through">
                ${product.price}
              </span>
            </div>
          );
        }
        return `$${product.price}`;
      },
    },
    {
      accessorKey: "inventory",
      header: "Inventory",
      cell: ({ row }) => {
        const product = row.original;
        if (product.manageVariants) {
          if (product.variantTrackInventory) {
            const totalInventory = product.productVariants.reduce(
              (total: number, variant: ProductVariantsItem) => {
                if (useWarehouseInventory) {
                  return (
                    total +
                    variant.warehouseInventory.reduce(
                      (warehouseTotal, warehouse) => {
                        return warehouseTotal + warehouse.inventory;
                      },
                      0
                    )
                  );
                } else {
                  return total + variant.inventory;
                }
              },
              0
            );

            return totalInventory > 0 ? "In Stock" : "Out of Stock";
          } else {
            const anyInStock = product.productVariants.some((variant) => {
              if (useWarehouseInventory) {
                return variant.warehouseInventory.some(
                  (warehouse) => warehouse.inStock
                );
              } else {
                return variant.inStock;
              }
            });
            return anyInStock ? "In Stock" : "Out of Stock";
          }
        } else {
          if (product.trackInventory) {
            let totalInventory = 0;
            if (useWarehouseInventory && product.warehouseInventory) {
              totalInventory = product.warehouseInventory.reduce(
                (total: number, warehouse: warehouseInventory) => {
                  return total + warehouse.inventory;
                },
                0
              );
            } else {
              totalInventory = product.inventory;
            }
            return totalInventory > 0 ? "In Stock" : "Out of Stock";
          } else {
            if (useWarehouseInventory && product.warehouseInventory) {
              return product.warehouseInventory.some(
                (warehouse) => warehouse.inStock
              )
                ? "In Stock"
                : "Out of Stock";
            } else {
              return product.inStock ? "In Stock" : "Out of Stock";
            }
          }
        }
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            className={`p-3 rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600 ${
              !row.original.showInStore && "bg-red-600 text-white"
            }`}
            onClick={() =>
              toggleVisibility(row.original._id, row.original.showInStore)
            }
          >
            {row.original.showInStore ? (
              <BsEye className="text-lg" />
            ) : (
              <BsEyeSlash className="text-lg" />
            )}
          </Button>
          <Button
            variant="outline"
            className="p-3 rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
            onClick={() => router.push(`/product/edit/${row.original._id}`)}
          >
            <MdOutlineEdit className="text-lg" />
          </Button>
          <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="p-3 rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
                onClick={() => setSelectedIds([row.original._id])}
              >
                <HiOutlineTrash className="text-lg" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete{" "}
                  {selectedIds.length === 1
                    ? "the selected product"
                    : `${selectedIds.length} selected products`}
                  .
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => handleDelete(selectedIds)}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ),
    },
  ];

  const handleDelete = async (ids: string[]) => {
    try {
      // First, fetch the products to get their image filenames
      const productsToDelete = data.filter((product) =>
        ids.includes(product._id)
      );
      const imageFilenames = productsToDelete.flatMap(
        (product) => product.images
      );

      // Delete the products
      const response = await fetch("/api/products", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids }),
      });

      if (response.ok) {
        const result = await response.json();

        // Delete the associated images
        const imageDeleteResults = await Promise.all(
          imageFilenames.map(async (filename) => {
            const imageResponse = await fetch(
              `/api/products/images?fileName=${encodeURIComponent(filename)}`,
              {
                method: "DELETE",
              }
            );
            return { filename, status: imageResponse.status };
          })
        );

        // Log any images that weren't deleted
        const failedDeletes = imageDeleteResults.filter(
          (result) => result.status !== 200
        );
        if (failedDeletes.length > 0) {
          console.warn("Some images could not be deleted:", failedDeletes);
        }

        setData((prevData) =>
          prevData.filter((product) => !ids.includes(product._id))
        );
        toast({
          title: result.message,
        });
      } else {
        throw new Error("Failed to delete products");
      }
    } catch (error) {
      console.error("Error deleting products:", error);
      toast({
        title: "Error deleting products",
        variant: "destructive",
      });
    } finally {
      setIsAlertOpen(false);
      setSelectedIds([]);
    }
  };

  return (
    <>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Products{" "}
          <span className="text-gray-500">
            {data.length !== 0 && data.length}
          </span>{" "}
        </h1>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link href="/product/homepage-featured">Homepage Featured</Link>
          </Button>
          <AddProductButton />
        </div>
      </div>
      {hiddenProductsCount > 0 && (
        <div className="flex gap-1 text-gray-600">
          <BsEyeSlash className="mt-1" />
          <p>
            {hiddenProductsCount} hidden{" "}
            {hiddenProductsCount === 1 ? "product" : "products"}
          </p>
        </div>
      )}
      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <BoxComponent>
          <DataTable
            columns={columns}
            data={data}
            enableSorting
            onReorder={handleReorder}
            draggedId={draggedId}
            onRowDragOver={handleDragOver}
            onRowDrop={handleDrop}
            onDelete={(ids) => {
              setSelectedIds(ids);
              setIsAlertOpen(true);
            }}
            useWarehouseInventory={useWarehouseInventory}
          />
        </BoxComponent>
      )}
      <Dialog
        open={!!pendingOrder}
        onOpenChange={(open) => {
          if (!open && !isReordering) {
            setPendingOrder(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Product Order</DialogTitle>
            <DialogDescription>
              Move {pendingOrder?.product.title} from position{" "}
              {pendingOrder?.oldPosition} to position{" "}
              {pendingOrder?.newPosition}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPendingOrder(null)}
              disabled={isReordering}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirmOrder} disabled={isReordering}>
              {isReordering ? "Saving..." : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ProductList;

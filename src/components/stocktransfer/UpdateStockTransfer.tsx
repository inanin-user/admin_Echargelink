import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import Image from "next/image";
import { Input } from "../ui/input";
import { useToast } from "@/hooks/use-toast";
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
  StockTransfer,
  StockTransferProduct,
  WarehouseQuantity,
} from "../../../types/stockTransfer";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Product } from "../../../types/product";
import { IoTrashOutline } from "react-icons/io5";

const UpdateStockTransfer = ({
  selectedStockTransfer,
  updateStockTransferDialogOpen,
  setUpdateStockTransferDialogOpen,
  fetchStockTransfer,
}: {
  selectedStockTransfer: StockTransfer | null;
  updateStockTransferDialogOpen: boolean;
  setUpdateStockTransferDialogOpen: React.Dispatch<
    React.SetStateAction<boolean>
  >;
  fetchStockTransfer: () => Promise<void>;
}) => {
  const { toast } = useToast();

  const [item, setItem] = useState<StockTransferProduct | null>(null);
  const [transferFrom, setTransferFrom] = useState<WarehouseQuantity | null>(
    null
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<{
    [key: string]: string;
  }>({});
  const [transferTo, setTransferTo] = useState<WarehouseQuantity[]>([]);
  const [totalTransferQuantity, setTotalTransferQuantity] = useState(0);
  const transferredQuantity = transferTo.reduce(
    (acc, warehouse) => acc + warehouse.quantity,
    0
  );
  const remainingQuantity = totalTransferQuantity - transferredQuantity;

  const updateTransferToQuantity = (
    warehouseCode: string,
    newQuantity: number
  ) => {
    setTransferTo((prevTransferTo) => {
      const adjustedQuantity = Math.min(
        newQuantity,
        remainingQuantity +
          (prevTransferTo.find((t) => t.warehouseCode === warehouseCode)
            ?.quantity || 0)
      );

      return prevTransferTo.map((transfer) =>
        transfer.warehouseCode === warehouseCode
          ? {
              ...transfer,
              quantity: adjustedQuantity,
            }
          : transfer
      );
    });
  };

  const confirmButtonCondition =
    transferTo.length === 0 ||
    !transferFrom ||
    transferTo.reduce((acc, transfer) => acc + transfer.quantity, 0) === 0;

  const createItem = () => {
    let id = "";

    if (!selectedProduct) {
      return;
    }

    const {
      title,
      price: basePrice,
      inventory: baseInventory,
      warehouseInventory: baseWarehouseInventory,
      manageVariants,
      trackInventory,
      variantTrackInventory,
    } = selectedProduct; // Get the base price
    const options = Object.entries(selectedOptions).map(
      ([optionName, optionValue]) => ({
        optionName,
        optionValue,
      })
    );

    let finalPrice = basePrice; // Default to the base price
    let inventory = baseInventory;
    let warehouseInventory = baseWarehouseInventory;

    // If there are options, find the matching variant based on selected options
    if (manageVariants) {
      const matchingVariant = selectedProduct.productVariants.find(
        (variant) => {
          // Check if all selected options match the variant's options
          return variant.variantOptions.every((option) =>
            options.some((selected) => selected.optionValue === option)
          );
        }
      );

      // Get the price of the matching variant, if found
      finalPrice = matchingVariant ? matchingVariant.price : basePrice; // Default to base price if no variant is found
      id = matchingVariant ? matchingVariant.id : selectedProduct._id;

      inventory = matchingVariant
        ? matchingVariant.warehouseInventory.reduce(
            (total, warehouse) => total + warehouse.inventory,
            0
          )
        : inventory;
      warehouseInventory = matchingVariant?.warehouseInventory;
    } else {
      id = selectedProduct._id;

      inventory = selectedProduct.warehouseInventory
        ? selectedProduct.warehouseInventory.reduce(
            (total, warehouse) => total + warehouse.inventory,
            0
          )
        : inventory;
    }

    if (
      (manageVariants && !variantTrackInventory) ||
      (!manageVariants && !trackInventory)
    ) {
      alert("This product does not track inventory");
      return;
    }

    if (inventory === 0) {
      alert("This product is out of stock.");
      return;
    }

    console.log(warehouseInventory);

    let warehouseQuantity = warehouseInventory
      ? warehouseInventory.map((warehouse) => ({
          warehouseCode: warehouse.warehouseCode,
          quantity: 0,
        }))
      : [];

    setItem({
      id,
      price: Number(finalPrice),
      title,
      quantity: 1,
      image: selectedProduct.images[0],
      warehouseQuantity,
      options,
      warehouseInventory,
      manageVariants: selectedProduct.manageVariants,
      trackInventory: selectedProduct.trackInventory,
      inventory,
      variantTrackInventory: selectedProduct.variantTrackInventory,
      sku: selectedProduct.sku,
    });
  };

  const fetchProduct = async () => {
    if (selectedStockTransfer) {
      try {
        const response = await fetch(`/api/stock-transfer/product`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: selectedStockTransfer.productId,
            manageVariants: selectedStockTransfer.manageVariants,
          }),
        });
        const data = await response.json();
        setItem(data);
      } catch (error) {
        console.error("Error fetching product:", error);
        toast({
          title: `Error fetching product: ${error}`,
          variant: "destructive",
        });
      }
    }
  };

  const handleSaveButton = async () => {
    try {
      const response = await fetch("/api/stock-transfer", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: selectedStockTransfer && selectedStockTransfer.productId,
          transferFrom: transferFrom,
          transferTo: transferTo,
        }),
      });
      if (response.ok) {
        toast({
          title: "Stock transfer updated successfully",
        });
        setUpdateStockTransferDialogOpen(false);
        fetchStockTransfer();
      }
    } catch (err) {
      console.error("Error updating stock transfer:", err);
      toast({
        title: "Error updating stock transfer",
        variant: "destructive",
      });
    }
  };

  const handleDeleteButton = async () => {
    try {
      const response = await fetch(`/api/stock-transfer`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: selectedStockTransfer && selectedStockTransfer._id,
        }),
      });
      if (response.ok) {
        toast({
          title: "Stock transfer deleted successfully",
        });
        setUpdateStockTransferDialogOpen(false);
        fetchStockTransfer();
      }
    } catch (err) {
      console.error("Error deleting stock transfer:", err);
      toast({
        title: "Error deleting stock transfer",
        variant: "destructive",
      });
    }
  };

  const handleConfirmButton = async () => {
    try {
      const response = await fetch(`/api/stock-transfer/confirm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item,
          transferFrom,
          transferTo,
          productId: selectedStockTransfer && selectedStockTransfer.productId,
          stockTransferId: selectedStockTransfer && selectedStockTransfer._id,
        }),
      });
      if (response.ok) {
        toast({
          title: "Stock transfer confirmed successfully",
        });
        setUpdateStockTransferDialogOpen(false);
        fetchStockTransfer();
      }
    } catch (err) {
      console.error("Error confirming stock transfer:", err);
      toast({
        title: "Error confirming stock transfer",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchProduct();
    createItem();
    if (selectedStockTransfer) {
      setTransferTo(selectedStockTransfer.transferTo);
      setTransferFrom(selectedStockTransfer.transferFrom);
      // Update totalTransferQuantity based on transferFrom
      if (selectedStockTransfer.transferFrom) {
        setTotalTransferQuantity(selectedStockTransfer.transferFrom.quantity);
      }
    }
  }, [updateStockTransferDialogOpen]);

  useEffect(() => {
    if (transferFrom) {
      setTotalTransferQuantity(transferFrom.quantity);
    }
  }, [transferFrom]);

  return (
    item && (
      <Dialog
        open={updateStockTransferDialogOpen}
        onOpenChange={setUpdateStockTransferDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Stock Transfer</DialogTitle>
          </DialogHeader>
          <>
            <div className="flex p-2 gap-3 items-center justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <Image
                    className="rounded-lg"
                    src={`${item.image ? `/uploads/${item.image}` : "/product.png"}`}
                    width={50}
                    height={50}
                    alt="product"
                  />
                </div>
                <div>
                  <p>{item.title}</p>
                  {item.options && item.options.length > 0 && (
                    <p className="text-gray-400 text-sm">
                      {item.options
                        .map((option) => option.optionValue)
                        .join(" | ")}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex justify-between">
              <RadioGroup
                value={transferFrom?.warehouseCode || ""}
                onValueChange={(value) => {
                  const selectedWarehouse = item?.warehouseInventory?.find(
                    (wh) => wh.warehouseCode === value
                  );
                  setTransferFrom(
                    selectedWarehouse
                      ? {
                          warehouseCode: selectedWarehouse.warehouseCode,
                          quantity: selectedWarehouse.inventory,
                        }
                      : null
                  );
                  setTotalTransferQuantity(
                    selectedWarehouse ? selectedWarehouse.inventory : 0
                  );
                  setTransferTo([]);
                }}
              >
                {item?.warehouseInventory?.map((warehouse) => (
                  <div
                    key={warehouse.warehouseCode}
                    className="flex items-center space-x-2"
                  >
                    <RadioGroupItem
                      value={warehouse.warehouseCode}
                      id={`warehouse-${warehouse.warehouseCode}`}
                      disabled={warehouse.inventory === 0}
                    />
                    <label
                      htmlFor={`warehouse-${warehouse.warehouseCode}`}
                      className="flex items-center space-x-2"
                    >
                      <span>{warehouse.warehouseCode}</span>
                      <span className="text-sm text-gray-500">
                        ({warehouse.inventory})
                      </span>
                    </label>
                  </div>
                ))}
              </RadioGroup>
              <div className="space-y-2 w-1/2">
                {item?.warehouseInventory?.map((warehouse) => (
                  <div className="flex justify-between">
                    <div className="flex gap-2 items-center">
                      <Checkbox
                        disabled={
                          transferFrom?.warehouseCode ===
                            warehouse.warehouseCode || !transferFrom
                        }
                        className="rounded-none"
                        checked={transferTo.some(
                          (transfer) =>
                            transfer.warehouseCode === warehouse.warehouseCode
                        )}
                        onCheckedChange={(checked) => {
                          setTransferTo((prevTransferTo) => {
                            if (checked) {
                              // Add warehouse to transfer list
                              return [
                                ...prevTransferTo,
                                {
                                  warehouseCode: warehouse.warehouseCode,
                                  quantity: 0, // Initial quantity is 0
                                },
                              ];
                            } else {
                              // Remove warehouse from transfer list
                              return prevTransferTo.filter(
                                (transfer) =>
                                  transfer.warehouseCode !==
                                  warehouse.warehouseCode
                              );
                            }
                          });
                        }}
                      />
                      <p>
                        <span>{warehouse.warehouseCode} </span>
                        <span className="text-sm text-gray-500">
                          ({warehouse.inventory})
                        </span>
                      </p>
                    </div>
                    <Input
                      type="number"
                      disabled={
                        transferFrom?.warehouseCode ===
                          warehouse.warehouseCode || transferFrom === null
                      }
                      value={
                        transferTo.find(
                          (transfer) =>
                            transfer.warehouseCode === warehouse.warehouseCode
                        )?.quantity || 0
                      }
                      onChange={(e) => {
                        const newQuantity = Number(e.target.value);
                        updateTransferToQuantity(
                          warehouse.warehouseCode,
                          newQuantity
                        );
                      }}
                      min="0"
                      className="w-24"
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
          <div className="flex justify-between mt-5">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button>
                  <IoTrashOutline />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Are you sure you want to delete this stock transfer?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will delete the stock
                    transfer record.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      handleDeleteButton();
                    }}
                  >
                    Continue
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => handleSaveButton()}>
                Save Change
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button disabled={confirmButtonCondition}>Confirm</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Are you sure you want to confirm this stock transfer?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will transfer the
                      inventory and create a stock transfer record.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        handleConfirmButton();
                      }}
                    >
                      Continue
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  );
};

export default UpdateStockTransfer;

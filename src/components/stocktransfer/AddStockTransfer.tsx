import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { IoIosAdd, IoMdAdd } from "react-icons/io";
import Image from "next/image";
import AddItemComponent from "../AddItemComponent";
import { IoTrashOutline } from "react-icons/io5";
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
  StockTransferProduct,
  WarehouseQuantity,
} from "../../../types/stockTransfer";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";

const AddStockTransfer = ({
  useWarehouseInventory,
  fetchStockTransfer,
}: {
  useWarehouseInventory: boolean;
  fetchStockTransfer: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [item, setItem] = useState<StockTransferProduct | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [transferFrom, setTransferFrom] = useState<WarehouseQuantity | null>(
    null
  );
  const [transferTo, setTransferTo] = useState<WarehouseQuantity[]>([]);
  const [totalTransferQuantity, setTotalTransferQuantity] = useState(0);
  const transferredQuantity = transferTo.reduce(
    (acc, warehouse) => acc + warehouse.quantity,
    0
  );
  const remainingQuantity = totalTransferQuantity - transferredQuantity;

  console.log(transferTo);

  // When updating transfer to warehouses, you can add a validation
  const updateTransferToQuantity = (
    warehouseCode: string,
    newQuantity: number
  ) => {
    setTransferTo((prevTransferTo) => {
      // Calculate the current total transferred quantity (excluding the warehouse being updated)
      const currentTotalTransferred = prevTransferTo
        .filter((transfer) => transfer.warehouseCode !== warehouseCode)
        .reduce((acc, transfer) => acc + transfer.quantity, 0);

      // Ensure the new total doesn't exceed the total transfer quantity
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

  const addButtonCondition =
    transferTo.length === 0 ||
    !transferFrom ||
    transferTo.reduce((acc, transfer) => acc + transfer.quantity, 0) === 0;

  const handleAddButton = async () => {
    try {
      const response = await fetch("/api/stock-transfer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item,
          transferFrom,
          transferTo,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        toast({
          title: "Product transferred successfully",
        });
        setItem(null);
        fetchStockTransfer();
        setDialogOpen(false);
        setTransferFrom(null);
        setTransferTo([]);
      } else {
        // Handle API errors
        toast({
          title: "Error transferring Product",
          description: data.message || "An unexpected error occurred",
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "Network Error",
        description:
          err instanceof Error ? err.message : "An unexpected error occurred",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <IoMdAdd className="text-lg" />
          Add Stock Transfer
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Stock Transfer</DialogTitle>
        </DialogHeader>
        {item ? (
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
                  {item.options.length > 0 && (
                    <p className="text-gray-400 text-sm">
                      {item.options
                        .map((option) => option.optionValue)
                        .join(" | ")}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={() => setItem(null)}
                >
                  <IoTrashOutline />
                </Button>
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
        ) : (
          <AddItemComponent
            item={item}
            setItem={setItem}
            trigger={
              <div className="p-3 border rounded-lg border-dashed border-gray-500 flex items-center relative">
                <Image
                  className="rounded-lg"
                  src="/product.png"
                  width={50}
                  height={50}
                  alt="product"
                />
                <div className="flex items-center absolute w-full select-none justify-center gap-2 cursor-pointer">
                  <IoIosAdd className="text-4xl text-gray-500 mt-[1px]" />
                  <p className="text-center  text-xl text-gray-500">
                    Add Product
                  </p>
                </div>
              </div>
            }
            useWarehouseInventory={useWarehouseInventory}
          />
        )}
        <Button disabled={addButtonCondition} onClick={() => handleAddButton()}>Add</Button>
        {/* <AlertDialog>
          <AlertDialogTrigger asChild>
            
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Are you sure you want to add this defective product?
              </AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will deduct the inventory and
                create a stock take record.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction>
                Continue
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog> */}
      </DialogContent>
    </Dialog>
  );
};

export default AddStockTransfer;

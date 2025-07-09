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
import { Textarea } from "../ui/textarea";
import Image from "next/image";
import AddItemComponent from "../AddItemComponent";
import { StockTakeProduct } from "../../../types/stockTake";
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

const AddDefectiveProductComponent = ({
  useWarehouseInventory,
  fetchStockTake,
}: {
  useWarehouseInventory: boolean;
  fetchStockTake: () => Promise<void>;
}) => {
  const { toast } = useToast();
  const [item, setItem] = useState<StockTakeProduct | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);

  const [description, setDescription] = useState("");

  const addButtonCondition =
    !item || // Disable if no item selected
    (useWarehouseInventory
      ? (item.warehouseInventory?.reduce(
          (total, warehouse) => total + warehouse.inventory,
          0
        ) || 0) === 0 ||
        // Disable if no defective quantity entered
        !(item.warehouseQuantity?.some((wh) => wh.quantity > 0) || false)
      : // For non-warehouse inventory
        item.quantity <= 0 || item.quantity > (item.inventory || 0));

  const updateWarehouseQuantity = (index: number, newQuantity: number) => {
    setItem((prev) => {
      if (!prev) return null;

      // Create a new object to trigger re-render
      const updatedItem = { ...prev };

      // Ensure warehouseQuantity exists
      if (!updatedItem.warehouseQuantity) {
        updatedItem.warehouseQuantity =
          prev.warehouseInventory?.map((wh) => ({
            warehouseCode: wh.warehouseCode,
            quantity: 0,
          })) || [];
      }

      // Create a new array to ensure state update
      const updatedWarehouseQuantity = [
        ...(updatedItem.warehouseQuantity || []),
      ];

      // Update the specific warehouse quantity
      if (updatedWarehouseQuantity[index]) {
        updatedWarehouseQuantity[index] = {
          ...updatedWarehouseQuantity[index],
          quantity: newQuantity,
        };
      }

      // Assign the updated warehouse quantity
      updatedItem.warehouseQuantity = updatedWarehouseQuantity;

      return updatedItem;
    });
  };

  const updateIndividualQuantity = (newQuantity: number) => {
    setItem((prev) => {
      if (!prev) return null;

      // Create a new object to trigger re-render
      const updatedItem = {
        ...prev,
        quantity: newQuantity,
      };

      return updatedItem;
    });
  };

  const handleAddButton = async () => {
    try {
      const response = await fetch("/api/stock-take", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item: { ...item, description },
        }),
      });
      const data = await response.json();
      if (response.ok) {
        toast({
          title: "Defective product added successfully",
        });
        setItem(null);
        setDescription("");
        fetchStockTake();
        setDialogOpen(false);
      } else {
        // Handle API errors
        toast({
          title: "Error Adding Defective Product",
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

  console.log(item)

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <IoMdAdd className="text-lg" />
          Add Defective Product
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Defective Product</DialogTitle>
        </DialogHeader>
        {item ? (
          <>
            <div className="flex p-2 gap-3 items-center justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <Image
                    className="rounded-lg"
                    src={`${item.image ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${item.image}` : "/product.png"}`}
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
            {/* <div className="flex flex-col lg:flex-row lg:items-center w-3/12 gap-2"> */}
            <div className="flex flex-col gap-3">
              {useWarehouseInventory &&
                item.warehouseInventory?.map((warehouse, index) => {
                  console.log(warehouse.inventory);
                  return (
                    <div
                      className="flex items-center justify-between"
                      key={warehouse.warehouseCode}
                    >
                      <h4 className="w-[120px]">
                        {warehouse.warehouseCode} ({warehouse.inventory})
                      </h4>
                      <Input
                        value={
                          item.warehouseQuantity &&
                          item.warehouseQuantity[index].quantity
                        }
                        className="w-[180px]"
                        type="number"
                        min={0}
                        max={warehouse.inventory}
                        onChange={(e) => {
                          const newQuantity = parseInt(e.target.value);
                          if (newQuantity > warehouse.inventory) {
                            toast({
                              title: "Cannot exceed available inventory",
                              description: `Maximum available quantity: ${warehouse.inventory}`,
                              variant: "destructive",
                            });
                            return;
                          }
                          updateWarehouseQuantity(index, newQuantity);
                        }}
                      />
                    </div>
                  );
                })}
            </div>
            {!useWarehouseInventory && (
              <div className="flex items-center">
                <div className="flex flex-col w-full">
                  <Input
                    className="h-8 rounded-sm"
                    type="number"
                    min={1}
                    max={item.inventory}
                    value={item.quantity}
                    onChange={(e) => {
                      const newQuantity = Number(e.target.value);
                      if (item.inventory && newQuantity > item.inventory) {
                        toast({
                          title: "Cannot exceed available inventory",
                          description: `Maximum available quantity: ${item.inventory}`,
                          variant: "destructive",
                        });
                        return;
                      }
                      updateIndividualQuantity(newQuantity);
                    }}
                  />
                  <p className="mt-1 text-xs text-gray-600">
                    Available qty: {item.inventory}
                  </p>
                </div>
              </div>
            )}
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

        <p>Description</p>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button disabled={addButtonCondition}>Add</Button>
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
              <AlertDialogAction onClick={() => handleAddButton()}>
                Continue
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
};

export default AddDefectiveProductComponent;

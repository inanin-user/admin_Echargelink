import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { IoMdAdd } from "react-icons/io";
import { Product } from "../../../../types/product";
import Image from "next/image";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ProductOrCustomItem } from "../../../../types/orders";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AddItemSearchBar from "@/components/AddItemSearchBar";

const AddItemComponent = ({
  itemList,
  setItemList,
  useWarehouseInventory,
}: {
  itemList: ProductOrCustomItem[];
  setItemList: React.Dispatch<React.SetStateAction<ProductOrCustomItem[]>>;
  useWarehouseInventory: boolean;
}) => {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<{
    [key: string]: string;
  }>({});

  const [isChooseOptionsOpen, setIsChooseOptionsOpen] = useState(false);
  const [search, setSearch] = useState("");
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/allProducts");
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        const result = await response.json();
        setAllProducts(result.products);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    fetchProducts();
  }, []);
  console.log(selectedProduct);

  const handleAddButton = () => {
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
      requiresSerialKeys,
      serialKeys,
    } = selectedProduct; // Get product info including serial keys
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
      if (useWarehouseInventory) {
        inventory = matchingVariant
          ? matchingVariant.warehouseInventory.reduce(
              (total, warehouse) => total + warehouse.inventory,
              0
            )
          : inventory;
        warehouseInventory = matchingVariant?.warehouseInventory;
      } else {
        console.log(matchingVariant?.inventory);
        inventory = matchingVariant?.inventory
          ? matchingVariant.inventory
          : inventory;
      }
    } else {
      id = selectedProduct._id;
      if (useWarehouseInventory) {
        inventory = selectedProduct.warehouseInventory
          ? selectedProduct.warehouseInventory.reduce(
              (total, warehouse) => total + warehouse.inventory,
              0
            )
          : inventory;
      }
    }

    // Handle serial keys for products that require them
    let selectedSerialKey = null;
    if (requiresSerialKeys && serialKeys && serialKeys.length > 0) {
      // Find the first available (unassigned) serial key
      const availableKey = serialKeys.find((key) => !key.isAssigned);
      if (!availableKey) {
        alert("No available serial keys for this product.");
        return;
      }
      selectedSerialKey = availableKey;
    }

    // Around line 124, modify the inventory check for serial key products
    if (
      (inventory === 0 && !selectedSerialKey) ||
      (requiresSerialKeys && !selectedSerialKey)
    ) {
      alert("This product is out of stock.");
      return;
    }
    if (itemList.find((p) => p.id === id)) {
      alert("This product is already in the order.");
      return;
    }

    console.log(warehouseInventory);

    let warehouseQuantity =
      useWarehouseInventory && warehouseInventory
        ? warehouseInventory.map((warehouse) => ({
            warehouseCode: warehouse.warehouseCode,
            quantity: 0,
          }))
        : [];

    setItemList((prev) => [
      ...prev,
      {
        id,
        price: Number(finalPrice),
        title,
        itemType: "product",
        image: selectedProduct.images[0],
        quantity: 1,
        warehouseQuantity,
        options,
        itemInfo: selectedProduct.itemInfo || "",
        warehouseInventory,
        manageVariants: selectedProduct.manageVariants,
        trackInventory: selectedProduct.trackInventory,
        inventory,
        variantTrackInventory: selectedProduct.variantTrackInventory,
        sku: selectedProduct.sku,
        requiresSerialKeys: selectedProduct.requiresSerialKeys,
        serialKey: selectedSerialKey
          ? {
              _id: (selectedSerialKey as any)._id,
              key: selectedSerialKey.key,
            }
          : undefined,
      },
    ]);

    setSelectedOptions({});
    setSelectedProduct(null);
    setIsDialogOpen(false);
  };

  // Function to check if all required options are selected
  const areAllOptionsSelected = () => {
    if (!selectedProduct) return false;
    const requiredOptions = selectedProduct.productOptions;
    return requiredOptions.every(
      (option) => selectedOptions[option.optionName]
    );
  };

  const filteredProducts = allProducts.filter((product) =>
    product.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Dialog
      open={isDialogOpen}
      onOpenChange={(open) => {
        if (!open) {
          // Reset selected product and options when closing the dialog
          setSelectedProduct(null);
          setSelectedOptions({});
        }
        setIsDialogOpen(open);
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2">
          <IoMdAdd className="text-lg" />
          Add Item
        </Button>
      </DialogTrigger>
      <DialogContent className="min-w-fit">
        <div>
          <AddItemSearchBar search={search} setSearch={setSearch} />
          <RadioGroup
            onValueChange={(value) => {
              const product = allProducts.find((p) => p._id === value);
              setSelectedProduct(product || null);
              setSelectedOptions({}); // Reset selected options
            }}
          >
            <div className="mt-5 max-h-[70vh] overflow-y-auto">
              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex justify-between cursor-pointer mt-2"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center">
                      <RadioGroupItem value={product._id} className="h-6 w-6" />
                    </div>
                    <Image
                      src={
                        product.images.length > 0
                          ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${product.images[0]}`
                          : "/product.png"
                      }
                      alt={product.title}
                      width={55}
                      height={55}
                      className="rounded-full"
                    />
                    <div>
                      <div className="flex gap-4">
                        <div className="max-w-xs overflow-hidden">
                          <h4 className=" truncate">{product.title}</h4>
                        </div>
                        {product._id === selectedProduct?._id &&
                          product.productOptions.length > 0 && (
                            <Dialog
                              open={isChooseOptionsOpen}
                              onOpenChange={(open) => {
                                setIsChooseOptionsOpen(open);
                              }}
                            >
                              <DialogTrigger asChild>
                                <Button className="text-xs h-7">
                                  Choose Options
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <h3 className="font-semibold">
                                  Add Product details
                                </h3>
                                {selectedProduct &&
                                  selectedProduct.productOptions.map(
                                    (option) => {
                                      const { optionName, choices } = option;
                                      return (
                                        <div
                                          className="flex flex-col gap-2"
                                          key={optionName}
                                        >
                                          <label className="text-sm">
                                            {optionName}
                                          </label>
                                          <Select
                                            onValueChange={(value) => {
                                              setSelectedOptions((prev) => ({
                                                ...prev,
                                                [optionName]: value,
                                              }));
                                            }}
                                          >
                                            <SelectTrigger>
                                              <SelectValue placeholder="Select" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {choices.map((value) => (
                                                <SelectItem
                                                  key={value}
                                                  value={value}
                                                >
                                                  {value}
                                                </SelectItem>
                                              ))}
                                            </SelectContent>
                                          </Select>
                                        </div>
                                      );
                                    }
                                  )}
                                <div className="flex justify-end">
                                  <Button
                                    onClick={() =>
                                      setIsChooseOptionsOpen(false)
                                    }
                                  >
                                    OK
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                      </div>
                      {Object.keys(selectedOptions).length > 0 &&
                        selectedProduct?._id === product._id && (
                          <p className="text-sm text-gray-500">
                            {/* {Object.entries(selectedOptions)
                              .map(([value]) => `${value}`)
                              .join(" | ")} */}
                            {Object.values(selectedOptions).join(" | ")}
                          </p>
                        )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </RadioGroup>
        </div>
        <div className="flex justify-between">
          <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (
                areAllOptionsSelected() ||
                selectedProduct?.productOptions.length === 0
              ) {
                handleAddButton();
              }
            }}
            disabled={
              !selectedProduct ||
              (selectedProduct.productOptions.length > 0 &&
                !areAllOptionsSelected())
            }
          >
            Add to Order
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddItemComponent;

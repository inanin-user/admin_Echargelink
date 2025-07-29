"use client";
import React, { useEffect, useState } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import ProductDropdown from "./ProductDropdown";
import { IoMdRefresh } from "react-icons/io";
import AddCustomItem from "./AddCustomItem";
import AddItemComponent from "./AddItemComponent";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { IProduct, Order, ProductOrCustomItem } from "../../../../types/orders";

const EditOrderComponent = ({
  order,
  useWarehouseInventory,
}: {
  order: Order;
  useWarehouseInventory: boolean;
}) => {
  const { orderNumber, _id, products, paid, total, discount, delivery } = order;
  const [editProducts, setEditProducts] = useState(products);
  const [reasonForEditing, setReasonForEditing] = useState("");
  const { toast } = useToast();
  const router = useRouter();

  const [originalProducts, setOriginalProducts] = useState<IProduct[]>([]);

  // Modify the useEffect to store the original data
  useEffect(() => {
    // Create deep copies of the products
    const originalProductsCopy = JSON.parse(JSON.stringify(products));
    setOriginalProducts(originalProductsCopy);

    const initializedProducts = products.map((product) => ({
      ...product,
      updateInventory: false,
      addDuringEdit: false,
      originalQuantity: product.quantity,
      originalWarehouse: product.selectedWarehouse,
      warehouseQuantity: product.warehouseQuantity
        ? JSON.parse(JSON.stringify(product.warehouseQuantity))
        : product.warehouseInventory?.map((wh) => ({
            warehouseCode: wh.warehouseCode,
            quantity: 0,
          })),
    }));
    setEditProducts(initializedProducts);
  }, [products]);

  console.log(order);

  const handleQuantityChange = (index: number, newQuantity: number) => {
    const updatedProducts = [...editProducts];
    const product = updatedProducts[index];

    // Prevent quantity reduction for serial key products
    if (product.requiresSerialKeys && newQuantity < product.quantity) {
      toast({
        title: "Cannot reduce quantity",
        description: "Products with serial keys cannot have their quantity reduced",
        variant: "destructive",
      });
      return;
    }

    // Check if the product should be removed
    if (updatedProducts[index].addDuringEdit && newQuantity === 0) {
      // Remove the product from the list
      updatedProducts.splice(index, 1);
    } else {
      // Update the quantity
      updatedProducts[index].quantity = newQuantity;
    }
    setEditProducts(updatedProducts);
  };

  const updateQuantity = (
    itemIndex: number,
    index: number,
    newQuantity: number
  ) => {
    const item = editProducts[itemIndex];
    setEditProducts((prev) => {
      const updatedItems = [...prev];
      if (useWarehouseInventory) {
        if (!updatedItems[itemIndex].warehouseQuantity) {
          updatedItems[itemIndex].warehouseQuantity =
            updatedItems[itemIndex].warehouseInventory?.map((wh) => ({
              warehouseCode: wh.warehouseCode,
              quantity: 0,
            })) || [];
        }

        // Safely update the quantity
        if (updatedItems[itemIndex].warehouseQuantity?.[index]) {
          updatedItems[itemIndex].warehouseQuantity[index].quantity =
            newQuantity;
        }
      } else {
        updatedItems[itemIndex].quantity = newQuantity;
      }

      return updatedItems;
    });
  };

  const handleRemoveProduct = (index: number) => {
    const updatedProducts = [...editProducts];
    const product = updatedProducts[index];

    if (product.requiresSerialKeys && !product.addDuringEdit) {
      toast({
        title: "Cannot remove",
        description: "Products with serial keys cannot be removed from existing orders",
        variant: "destructive",
      });
      return;
    }

    if (updatedProducts[index].addDuringEdit) {
      updatedProducts.splice(index, 1);
    } else {
      if (useWarehouseInventory) {
        updatedProducts[index].warehouseQuantity = updatedProducts[
          index
        ].warehouseQuantity?.map((warehouse) => ({
          ...warehouse,
          quantity: 0,
        }));
      } else {
        updatedProducts[index].quantity = 0; // Set quantity to 0
      }
    }
    setEditProducts(updatedProducts);
  };

  const handleAddProduct = (index: number) => {
    const updatedProducts = [...editProducts];
    updatedProducts[index].quantity += 1; // Increase quantity by 1
    setEditProducts(updatedProducts);
  };

  const handleInventoryUpdate = (index: number, isChecked: boolean) => {
    const updatedProducts = [...editProducts];
    updatedProducts[index].updateInventory = isChecked; // Update the field based on checkbox state
    setEditProducts(updatedProducts);
  };

  const productTotal = editProducts.reduce((total, product) => {
    const { warehouseQuantity } = product;
    if (useWarehouseInventory && warehouseQuantity) {
      return (
        total +
        warehouseQuantity.reduce(
          (acc, warehouse) => acc + warehouse.quantity,
          0
        ) *
          product.price
      );
    }
    return total + product.quantity * product.price;
  }, 0);

  // Calculate the total price of the order
  const calculateTotal = () => {
    return productTotal - discount.value + delivery.rate;
  };

  useEffect(() => {
    const initializedProducts = products.map((product) => ({
      ...product,
      updateInventory: false,
      addDuringEdit: false,
      originalQuantity: product.quantity,
      originalWarehouse: product.selectedWarehouse,
    }));
    setEditProducts(initializedProducts);
  }, [products]);

  console.log(editProducts);

  const handleUpdateOrderButton = async () => {
    try {
      const response = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: _id,
          editProducts,
          newTotal: calculateTotal(),
          reasonForEditing,
        }),
      });
      if (response.ok) {
        toast({
          title: "Order was updated successfully",
        });
        // Redirect to the order details page
        window.location.href = `/orders/${_id}`;
      }
    } catch (error) {
      console.error("Error updating order:", error);
    }
  };

  const hasWarehouseQuantityChanged = (
    product: ProductOrCustomItem,
    itemIndex: number
  ) => {
    const originalProduct = originalProducts[itemIndex];

    if (!originalProduct?.warehouseQuantity || !product.warehouseQuantity) {
      return false;
    }

    return product.warehouseQuantity.some((wh, index) => {
      const originalQty =
        originalProduct.warehouseQuantity?.[index]?.quantity || 0;
      const currentQty = wh.quantity || 0;
      return originalQty !== currentQty;
    });
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <Breadcrumb className="mb-5">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/orders">Orders</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/orders/${_id}`}>
              Order #{orderNumber}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Edit Order</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100">
          Edit Order #{orderNumber}
        </h1>
        <div className="flex gap-5">
          <Button
            className="rounded-3xl"
            variant="outline"
            onClick={() => router.push(`/orders`)}
          >
            Cancel
          </Button>
          <Button
            className="rounded-3xl"
            onClick={() => handleUpdateOrderButton()}
          >
            Update Order
          </Button>
        </div>
      </div>
      <div className="lg:flex lg:justify-between lg:gap-5">
        <div className="lg:w-8/12">
          <div className="pt-4 bg-white rounded-t-md mt-5">
            <div className="pl-8 pr-4 flex justify-between pb-3 items-center">
              <h3 className=" font-semibold">Items ({editProducts.length})</h3>
              <div className="flex gap-3">
                <AddCustomItem setItemList={setEditProducts} />
                <AddItemComponent
                  setItemList={setEditProducts}
                  useWarehouseInventory={useWarehouseInventory}
                  editProducts={editProducts}
                />
              </div>
            </div>
            {editProducts.map((product, itemIndex) => {
              const {
                title,
                price,
                options,
                warehouseInventory,
                selectedWarehouse,
                inventory,
                warehouseQuantity,
              } = product;
              const originalQuantity = !product.addDuringEdit
                ? products[itemIndex].quantity
                : 0; // Get original quantity

              // Calculate the maximum allowed quantity
              const getCurrentWarehouseInventory = () => {
                if (warehouseInventory && selectedWarehouse) {
                  const warehouse = warehouseInventory.find(
                    (wh) => wh.warehouseCode === selectedWarehouse
                  );
                  return warehouse ? warehouse.inventory : 0;
                }
                return product.inventory || 0;
              };

              // Calculate max quantity: current warehouse inventory + original quantity
              const maxQuantity = useWarehouseInventory
                ? getCurrentWarehouseInventory() + originalQuantity
                : (inventory ? inventory : 0) + originalQuantity;

              const warehouseTotalQuantity =
                warehouseQuantity &&
                warehouseQuantity.reduce(
                  (acc, warehouse) => acc + warehouse.quantity,
                  0
                );

              const checkQuantity0 =
                (useWarehouseInventory && warehouseTotalQuantity === 0) ||
                product.quantity === 0;
              return (
                <div
                  key={itemIndex}
                  className="p-4 border-t text-sm flex justify-between w-full"
                >
                  <div className="flex gap-4 items-center">
                    <div className="relative">
                      <Image
                        src={`${product.image ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${product.image}` : "/product.png"}`}
                        alt="product"
                        height={40}
                        width={40}
                        className="rounded-full"
                      />
                      {checkQuantity0 && (
                        <div className="top-0 h-[40px] w-[40px] bg-white/50 rounded-full absolute"></div>
                      )}
                    </div>
                    <div className="max-w-xs overflow-hidden">
                      <p
                        className={`font-semibold truncate ${
                          checkQuantity0 && "text-gray-300"
                        }`}
                      >
                        {title}
                      </p>
                      {options !== undefined && options.length > 0 && (
                        <p className="text-sm text-gray-600">
                          {options.map((option, index) => {
                            // Assuming options is an array of strings
                            const split =
                              index !== options.length - 1 ? " | " : "";
                            return `${option.optionValue}${split}`;
                          })}
                        </p>
                      )}
                      <p className={`${checkQuantity0 && "text-gray-300"}`}>
                        Price: ${price.toFixed(2)}
                      </p>
                      {/* {product.requiresSerialKeys && (
                        <p className="text-xs text-amber-600">
                          Serial key: {product.serialKey?.key}
                        </p>
                      )} */}
                      {(hasWarehouseQuantityChanged(product, itemIndex) ||
                        product.quantity !== originalQuantity) &&
                        product.itemType === "product" && (
                          <div className="flex items-center gap-2">
                            <Input
                              type="checkbox"
                              className="h-4 w-4"
                              checked={product.updateInventory || false}
                              onChange={(e) =>
                                handleInventoryUpdate(
                                  itemIndex,
                                  e.target.checked
                                )
                              }
                            />
                            <label>Update inventory</label>
                          </div>
                        )}
                    </div>
                  </div>
                  <div className="flex gap-10">
                    {/* {useWarehouseInventory && (
                      <Select
                        value={product.selectedWarehouse || ""}
                        onValueChange={(value) => {
                          const updatedProducts = [...editProducts];
                          updatedProducts[index] = {
                            ...updatedProducts[index],
                            selectedWarehouse: value,
                          };
                          setEditProducts(updatedProducts);
                        }}
                      >
                        <SelectTrigger className="w-[150px] h-7">
                          <SelectValue placeholder="Select Warehouse" />
                        </SelectTrigger>
                        <SelectContent>
                          {product.warehouseInventory &&
                            product.warehouseInventory.map((warehouse) => (
                              <SelectItem
                                key={warehouse.warehouseCode}
                                value={warehouse.warehouseCode}
                                disabled={warehouse.inventory === 0}
                              >
                                {warehouse.warehouseCode} ({warehouse.inventory}
                                )
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    )} */}
                    <div className="flex flex-col gap-2">
                      {!useWarehouseInventory && (
                        <Input
                          type="number"
                          value={product.quantity}
                          min="0"
                          max={maxQuantity}
                          className="h-7 w-20 rounded-[6px]"
                          onChange={(e) => {
                            const newQuantity = parseInt(e.target.value, 10);

                            // Validate against maximum quantity
                            if (newQuantity > maxQuantity) {
                              toast({
                                title: "Cannot exceed available inventory",
                                description: `Maximum available quantity: ${maxQuantity}`,
                                variant: "destructive",
                              });
                              return;
                            }

                            handleQuantityChange(itemIndex, newQuantity);
                          }}
                        />
                      )}
                      {useWarehouseInventory &&
                        warehouseInventory?.map((warehouse, index) => {
                          const originalWarehouseQuantity =
                            originalProducts[itemIndex]?.warehouseQuantity;
                          const maximumQuantity =
                            warehouse.inventory +
                            (originalWarehouseQuantity
                              ? originalWarehouseQuantity[index].quantity
                              : 0);

                          return (
                            <div
                              className="flex items-center"
                              key={warehouse.warehouseCode}
                            >
                              <h4 className="w-[100px]">
                                {warehouse.warehouseCode} ({warehouse.inventory}
                                )
                              </h4>
                              <div>
                                <Input
                                  value={
                                    warehouseQuantity &&
                                    warehouseQuantity[index].quantity
                                  }
                                  className="w-[180px]"
                                  type="number"
                                  min={0}
                                  max={maximumQuantity}
                                  onChange={(e) => {
                                    const newQuantity = parseInt(
                                      e.target.value
                                    );
                                    if (newQuantity > maximumQuantity) {
                                      toast({
                                        title:
                                          "Cannot exceed available inventory",
                                        description: `Maximum available quantity: ${maximumQuantity}`,
                                        variant: "destructive",
                                      });
                                      return;
                                    }
                                    updateQuantity(
                                      itemIndex,
                                      index,
                                      newQuantity
                                    );
                                  }}
                                />
                                {hasWarehouseQuantityChanged(
                                  product,
                                  itemIndex
                                ) &&
                                  product.addDuringEdit && (
                                    <p className="mt-2 text-center text-xs text-gray-600">
                                      Original qty:{" "}
                                      {originalWarehouseQuantity &&
                                        originalWarehouseQuantity[index]
                                          .quantity}
                                    </p>
                                  )}
                              </div>
                            </div>
                          );
                        })}
                      {!product.addDuringEdit &&
                        !useWarehouseInventory &&
                        product.quantity !== products[itemIndex].quantity && (
                          <p className="mt-2 text-center text-xs text-gray-600">
                            Original qty: {products[itemIndex].quantity}
                          </p>
                        )}
                      {!useWarehouseInventory && (
                        <p className="mt-1 text-center text-xs text-gray-600">
                          Inventory qty: {product.inventory}
                        </p>
                      )}
                    </div>

                    {product.quantity > 0 && (
                      <div className="flex items-center font-semibold">
                        ${(product.quantity * product.price).toFixed(2)}
                      </div>
                    )}
                    <div className="flex items-center">
                      {product.quantity > 0 ? (
                        <ProductDropdown
                          onRemove={() => handleRemoveProduct(itemIndex)}
                          product={product} // Pass the product to the dropdown
                          originalPrice={
                            !product.addDuringEdit
                              ? products[itemIndex].price
                              : 0
                          }
                          onPriceChange={(newPrice: number) => {
                            const updatedProducts = [...editProducts];
                            updatedProducts[itemIndex].price = newPrice; // Update the product price
                            setEditProducts(updatedProducts);
                          }}
                        />
                      ) : (
                        <Button
                          variant="outline"
                          className="text-[12px] h-7 gap-1"
                          onClick={() => handleAddProduct(itemIndex)}
                        >
                          <IoMdRefresh className="text-[15px]" />
                          Add Again
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="pt-4 bg-white rounded-md mt-5">
            <h3 className="px-8 pb-3 font-semibold">Reason for editing</h3>
            <hr />
            <div className="px-8 py-5">
              <Input
                className="rounded-[8px]"
                placeholder="e.g., Customer called to add an item"
                value={reasonForEditing}
                onChange={(e) => setReasonForEditing(e.target.value)}
              />
              <p className="text-[13px] mt-1">
                Only you and other staff members will see this.
              </p>
            </div>
          </div>
        </div>
        <div className="pt-4 bg-white rounded-md mt-5 lg:w-4/12">
          <h3 className="px-8 pb-3 font-semibold">Order summary</h3>
          <hr />
          <div className="px-8 py-5">
            <div className="flex justify-between text-sm mb-1">
              <p>Items</p>
              <p>${productTotal.toFixed(2)}</p> {/* Display calculated total */}
            </div>
            {delivery.name !== "" && (
              <div className="flex justify-between text-sm mb-1">
                <p>Delivery</p>
                <p>${delivery.rate.toFixed(2)}</p>{" "}
              </div>
            )}
            {discount.value > 0 && (
              <div className="flex justify-between text-sm mb-4">
                <p>Discount</p>
                <p>-${discount.value.toFixed(2)}</p>{" "}
                {/* Display calculated total */}
              </div>
            )}
            <hr />
            <div className="flex justify-between text-sm my-4 font-semibold">
              <p>Updated Total</p>
              <p>${calculateTotal().toFixed(2)}</p>
            </div>
            <hr />
            <div className="flex justify-between text-sm mt-4">
              <p>Amount Paid</p>
              <p>${paid ? total.toFixed(2) : (0).toFixed(2)}</p>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <p>Amount Due</p>
              <p>
                $
                {paid && calculateTotal() > total
                  ? (calculateTotal() - total).toFixed(2)
                  : paid && calculateTotal() <= total
                    ? (0).toFixed(2)
                    : calculateTotal().toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditOrderComponent;

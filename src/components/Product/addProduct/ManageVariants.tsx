import React, { useEffect } from "react";
import {
  ProductOptionsItem,
  ProductVariantsItem,
} from "../../../../types/addProductComponent";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { BsEye, BsEyeSlash } from "react-icons/bs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { warehouseInventory } from "../../../../types/product";

interface ManageVariantsProps {
  productOptions: ProductOptionsItem[];
  productVariants: ProductVariantsItem[];
  setProductVariants: React.Dispatch<
    React.SetStateAction<ProductVariantsItem[]>
  >;
  variantTrackInventory: boolean;
  setVariantTrackInventory: React.Dispatch<React.SetStateAction<boolean>>;
  useWarehouseInventory: boolean;
}

const ManageVariants: React.FC<ManageVariantsProps> = ({
  productOptions,
  productVariants,
  setProductVariants,
  variantTrackInventory,
  setVariantTrackInventory,
  useWarehouseInventory,
}) => {
  const handleVariantChange = (
    index: number,
    field: keyof ProductVariantsItem,
    value: string | number | boolean
  ) => {
    setProductVariants((prevVariants) => {
      const newVariants = [...prevVariants];
      newVariants[index] = { ...newVariants[index], [field]: value };
      return newVariants;
    });
  };

  const handleWarehouseInventoryChange = (
    variantIndex: number,
    warehouseIndex: number,
    field: keyof warehouseInventory,
    value: string | number | boolean
  ) => {
    setProductVariants((prevVariants) => {
      const newVariants = [...prevVariants];
      const newWarehouseInventory = [
        ...newVariants[variantIndex].warehouseInventory,
      ];
      newWarehouseInventory[warehouseIndex] = {
        ...newWarehouseInventory[warehouseIndex],
        [field]: value,
      };
      newVariants[variantIndex] = {
        ...newVariants[variantIndex],
        warehouseInventory: newWarehouseInventory,
      };
      return newVariants;
    });
  };

  console.log(productVariants)

  return (
    <div className="mt-10 bg-white rounded-lg py-8">
      <div className="flex gap-3 px-8 pb-5">
        <h2 className="text-xl font-semibold">Manage variants</h2>
        <p className="font-semibold text-gray-400 text-xl">
          {productVariants.length}
        </p>
      </div>
      <div className="px-8 flex gap-2 pb-5">
        <Switch
          checked={variantTrackInventory}
          onCheckedChange={() => setVariantTrackInventory((prev) => !prev)}
        />
        <label>Manage pricing and inventory for each product variant</label>
      </div>
      <hr />
      {productVariants.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Variant</TableHead>
              {variantTrackInventory && <TableHead>Price</TableHead>}
              {!variantTrackInventory && <TableHead>Stock Status</TableHead>}
              {variantTrackInventory && <TableHead>Inventory</TableHead>}
              <TableHead>Cost</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Visibility</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {productVariants.map((variant, index) => (
              <TableRow key={index}>
                <TableCell>{variant.variantOptions.join(" / ")}</TableCell>

                {variantTrackInventory && (
                  <TableCell>
                    <p className="absolute mt-[10px] ml-3">$</p>
                    <Input
                      min={0}
                      className="pl-7"
                      type="number"
                      value={variant.price}
                      onChange={(e) =>
                        handleVariantChange(
                          index,
                          "price",
                          parseFloat(e.target.value)
                        )
                      }
                    />
                  </TableCell>
                )}

                {!variantTrackInventory &&
                  (useWarehouseInventory ? (
                    <TableCell>
                      <div className="flex flex-col gap-3">
                        {variant.warehouseInventory.map(
                          (warehouse, warehouseIndex) => {
                            return (
                              <div className="flex items-center">
                                <p className=" w-[100px]">
                                  {warehouse.warehouseCode}
                                </p>
                                <Select
                                  value={
                                    warehouse.inStock
                                      ? "in_stock"
                                      : "out_of_stock"
                                  }
                                  onValueChange={(value) =>
                                    handleWarehouseInventoryChange(
                                      index,
                                      warehouseIndex,
                                      "inStock",
                                      value === "in_stock"
                                    )
                                  }
                                >
                                  <SelectTrigger className="w-[120px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="in_stock">
                                      In stock
                                    </SelectItem>
                                    <SelectItem value="out_of_stock">
                                      Out of stock
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            );
                          }
                        )}
                      </div>
                    </TableCell>
                  ) : (
                    <TableCell>
                      <Select
                        value={variant.inStock ? "in_stock" : "out_of_stock"}
                        onValueChange={(value) =>
                          handleVariantChange(
                            index,
                            "inStock",
                            value === "in_stock"
                          )
                        }
                      >
                        <SelectTrigger className="w-[120px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="in_stock">In stock</SelectItem>
                          <SelectItem value="out_of_stock">
                            Out of stock
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  ))}
                {variantTrackInventory &&
                  (useWarehouseInventory ? (
                    <TableCell>
                      <div className="flex flex-col gap-3">
                        {variant.warehouseInventory.map(
                          (warehouse, warehouseIndex) => {
                            return (
                              <div className="flex items-center">
                                <p className="w-[150px]">
                                  {warehouse.warehouseCode}
                                </p>
                                <Input
                                  min={0}
                                  type="number"
                                  value={warehouse.inventory}
                                  onChange={(e) =>
                                    handleWarehouseInventoryChange(
                                      index,
                                      warehouseIndex,
                                      "inventory",
                                      parseInt(e.target.value)
                                    )
                                  }
                                />
                              </div>
                            );
                          }
                        )}
                      </div>
                    </TableCell>
                  ) : (
                    <TableCell>
                      <Input
                        min={0}
                        type="number"
                        value={variant.inventory}
                        onChange={(e) =>
                          handleVariantChange(
                            index,
                            "inventory",
                            parseInt(e.target.value)
                          )
                        }
                      />
                    </TableCell>
                  ))}

                <TableCell>
                  <p className="absolute mt-[10px] ml-3">$</p>
                  <Input
                    min={0}
                    className="pl-7"
                    type="number"
                    value={variant.cost}
                    onChange={(e) =>
                      handleVariantChange(
                        index,
                        "cost",
                        parseFloat(e.target.value)
                      )
                    }
                  />
                </TableCell>
                <TableCell>
                  <Input
                    value={variant.sku}
                    onChange={(e) =>
                      handleVariantChange(index, "sku", e.target.value)
                    }
                  />
                </TableCell>

                <TableCell>
                  <button
                    onClick={() =>
                      handleVariantChange(
                        index,
                        "visibility",
                        !variant.visibility
                      )
                    }
                    className="focus:outline-none"
                  >
                    {variant.visibility ? (
                      <BsEye className="text-pink-500 h-5 w-5" />
                    ) : (
                      <BsEyeSlash className="text-gray-400 h-5 w-5" />
                    )}
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};

export default ManageVariants;

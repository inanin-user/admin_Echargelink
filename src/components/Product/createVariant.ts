import {
  ProductOptionsItem,
  ProductVariantsItem,
} from "../../../types/addProductComponent";
import { warehouseInventory } from "../../../types/product";

export function createVariants(
  productOptions: ProductOptionsItem[],
  productVariants: ProductVariantsItem[],
  setProductVariants: React.Dispatch<
    React.SetStateAction<ProductVariantsItem[]>
  >,
  formattedWarehouses: warehouseInventory[],
  price: number
) {
  const newVariants = generateVariants(
    productOptions,
    formattedWarehouses,
    price
  );
  console.log(newVariants);
  setProductVariants(newVariants);
}

function generateRandomId(): string {
  return Math.random().toString(36).substr(2, 9);
}

const generateVariants = (
  options: ProductOptionsItem[],
  formattedWarehouses: warehouseInventory[],
  price: number
): ProductVariantsItem[] => {
  const generateCombinations = (
    optionIndex: number,
    currentCombination: string[]
  ): string[][] => {
    if (optionIndex === options.length) {
      return [currentCombination];
    }

    const currentOption = options[optionIndex];
    let combinations: string[][] = [];

    for (const choice of currentOption.choices) {
      combinations = combinations.concat(
        generateCombinations(optionIndex + 1, [...currentCombination, choice])
      );
    }

    return combinations;
  };

  const variantCombinations = generateCombinations(0, []);

  return variantCombinations.map((combination) => ({
    id: generateRandomId(),
    variantOptions: combination,
    price,
    inStock: true,
    inventory: 0,
    visibility: true,
    cost: 0,
    sku: "",
    warehouseInventory: formattedWarehouses,
  }));
};

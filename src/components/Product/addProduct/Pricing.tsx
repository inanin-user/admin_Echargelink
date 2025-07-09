import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import React, { useState, useEffect } from "react";

interface PricingProps {
  price: number;
  setPrice: React.Dispatch<React.SetStateAction<number>>;
  costOfGood: number;
  setCostOfGood: React.Dispatch<React.SetStateAction<number>>;
  onSale: boolean;
  setOnSale: React.Dispatch<React.SetStateAction<boolean>>;
  salePrice: number;
  setSalePrice: React.Dispatch<React.SetStateAction<number>>;
}

const Pricing: React.FC<PricingProps> = ({
  price,
  setPrice,
  costOfGood,
  setCostOfGood,
  onSale,
  setOnSale,
  salePrice,
  setSalePrice,
}) => {
  const profit = (onSale ? salePrice : price || 0) - (costOfGood || 0);
  const margin =
    price === 0
      ? 0
      : ((profit / (onSale ? salePrice : price)) * 100).toFixed(2);

  const [discountPercentage, setDiscountPercentage] = useState(true);
  const [discountField, setDiscountField] = useState(0);
  const [discountChanged, setDiscountChanged] = useState(false);

  useEffect(() => {
    if (discountChanged || !onSale) {
      calculateSalePrice();
    }
  }, [price, discountField, discountPercentage, onSale, discountChanged]);

  useEffect(() => {
    calculateSalePrice();
  }, [price, discountField, discountPercentage]);

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = parseFloat(value);
    setPrice(numValue)
  };

  const handleCostOfGoodChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCostOfGood(parseFloat(value));
  };

  const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "") {
      setDiscountField(0);
      return;
    }
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      if (discountPercentage) {
        setDiscountField(Math.min(100, Math.max(0, numValue)));
      } else {
        setDiscountField(Math.max(0, Math.min(price || 0, numValue)));
      }
    }
    setDiscountChanged(true);
  };

  const calculateSalePrice = () => {
    if (!onSale) {
      setSalePrice(price);
      return;
    }

    const priceValue = price || 0;
    if (!discountChanged) {
      const salePriceValue = salePrice || 0;
      if (discountPercentage) {
        const discountPercent =
          ((priceValue - salePriceValue) / priceValue) * 100;
        setDiscountField(discountPercent);
      } else {
        setDiscountField(priceValue - salePriceValue);
      }
    } else {
      const discountValue = discountField || 0;
      if (discountPercentage) {
        const discountAmount = (priceValue * discountValue) / 100;
        setSalePrice(priceValue - discountAmount);
      } else {
        setSalePrice(priceValue - discountValue);
      }
    }
  };

  const SwitchComponent = ({ description }: { description: string }) => {
    return (
      <div className="flex gap-2 mt-8">
        <Switch
          checked={onSale}
          onCheckedChange={() => {
            setOnSale((prev) => !prev);
            setDiscountChanged(false);
          }}
        />
        <label>{description}</label>
      </div>
    );
  };

  return (
    <div className="mt-10 bg-white rounded-lg py-8">
      <h2 className="text-xl font-semibold px-8 pb-5">Pricing</h2>
      <hr />
      <div className="px-8">
        <h3 className="mt-10 mb-4">Price *</h3>
        <div className="relative">
          <p className="absolute mt-2 ml-3">$</p>
          <Input
            type="number"
            value={price}
            onChange={handlePriceChange}
            className="pl-7"
            step="0.01"
          />
        </div>
        <SwitchComponent description="On sale" />
        {onSale && (
          <div className="flex flex-row gap-12">
            <div className="w-1/3">
              <h3 className="mt-10 mb-4">Discount</h3>
              <div className="flex">
                <Input
                  className="pl-4 rounded-r-none"
                  type="number"
                  value={discountField || ""}
                  onChange={handleDiscountChange}
                  min={0}
                  max={discountPercentage ? 100 : undefined}
                  step="0.01"
                />
                <div className="bg-pink-100 flex px-1 gap-2 border rounded-r-sm items-center">
                  <Button
                    variant={"ghost"}
                    className={`h-[30px] w-[30px] rounded-sm text-pink-400 hover:bg-pink-500 hover:text-white ${
                      discountPercentage ? "bg-pink-600 text-white" : ""
                    }`}
                    onClick={() => {
                      setDiscountPercentage(true);
                      setDiscountField(Math.min(100, discountField));
                    }}
                  >
                    %
                  </Button>
                  <Button
                    variant={"ghost"}
                    className={`h-[30px] w-[50px] rounded-sm text-pink-400 hover:bg-pink-500 hover:text-white ${
                      !discountPercentage ? "bg-pink-600 text-white" : ""
                    }`}
                    onClick={() => setDiscountPercentage(false)}
                  >
                    HK$
                  </Button>
                </div>
              </div>
            </div>
            <div className="w-1/3">
              <h3 className="mt-10 mb-4">Sale Price</h3>
              <div className="relative">
                <p className="absolute mt-2 ml-3">$</p>
                <Input
                  type="number"
                  className="pl-7"
                  value={salePrice}
                  disabled
                  step="0.01"
                />
              </div>
            </div>
            <div className="w-1/3" />
          </div>
        )}
        <div className="flex flex-row justify-between gap-12">
          <div className="w-1/3">
            <h3 className="mt-10 mb-4">Cost of goods</h3>
            <div className="relative">
              <p className="absolute mt-2 ml-3">$</p>
              <Input
                className="pl-7"
                type="number"
                value={costOfGood}
                onChange={handleCostOfGoodChange}
                step="0.01"
              />
            </div>
          </div>
          <div className="w-1/3">
            <h3 className="mt-10 mb-4">Profit</h3>
            <div className="relative">
              <p className="absolute mt-2 ml-3">$</p>
              <Input className="pl-7" disabled value={profit.toFixed(2)} />
            </div>
          </div>
          <div className="w-1/3">
            <h3 className="mt-10 mb-4">Margin</h3>
            <div className="relative">
              <Input className="pr-8" disabled value={margin} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                %
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;

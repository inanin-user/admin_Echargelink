import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LuTrash } from "react-icons/lu";
import { MdOutlineModeEdit } from "react-icons/md";

const EditDiscountDialog = ({
  onOpen,
  setOnOpen,
  discountValue,
  setDiscountValue,
  discountReason,
  setDiscountReason,
  handleApplyDiscount,
}: {
  onOpen: boolean;
  setOnOpen: React.Dispatch<React.SetStateAction<boolean>>;
  discountValue: number;
  setDiscountValue: React.Dispatch<React.SetStateAction<number>>;
  discountReason: string;
  setDiscountReason: React.Dispatch<React.SetStateAction<string>>;
  handleApplyDiscount: () => void;
}) => {
  return (
    <Dialog open={onOpen} onOpenChange={setOnOpen}>
      <DialogContent>
        <DialogHeader>Edit discount</DialogHeader>
        <div>
          <label className="text-sm">Discount value</label>
          <div className="relative">
            <p className="mt-[8px] text-gray-500 ml-3 absolute">$</p>
            <Input
              className="pl-6 w-48 rounded-sm"
              type="number"
              placeholder="0"
              value={discountValue}
              onChange={(e) => setDiscountValue(Number(e.target.value))}
            />
          </div>
          <div className="mt-3">
            <label className="text-sm mt-4">
              Discount reason (optional, customers will not see this)
            </label>
            <Input
              className="rounded-sm"
              value={discountReason}
              onChange={(e) => setDiscountReason(e.target.value)}
            />
          </div>
          <div className="flex justify-end mt-5">
            <Button
              disabled={discountValue === 0}
              onClick={() => {
                handleApplyDiscount();
                setOnOpen(false);
              }}
            >
              OK
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const DiscountComponent = ({
  haveItem,
  discountValue,
  setDiscountValue,
  discountReason,
  setDiscountReason,
  setAppliedDiscount,
  appliedDiscount,
}: {
  haveItem: boolean;
  discountValue: number;
  setDiscountValue: React.Dispatch<React.SetStateAction<number>>;
  discountReason: string;
  setDiscountReason: React.Dispatch<React.SetStateAction<string>>;
  setAppliedDiscount: React.Dispatch<
    React.SetStateAction<{
      value: number;
      reason: string;
    } | null>
  >;
  appliedDiscount: { value: number; reason: string } | null;
}) => {
  const [onOpen, setOnOpen] = useState(false);
  // const [onOpenDelivery, setOnOpenDelivery] = useState(false);

  const handleApplyDiscount = () => {
    setAppliedDiscount({ value: discountValue, reason: discountReason });
    setDiscountValue(0);
    setDiscountReason("");
    setOnOpen(false);
  };

  const handleEditDiscountClick = () => {
    if (appliedDiscount) {
      setDiscountValue(appliedDiscount.value);
      setDiscountReason(appliedDiscount.reason);
    }
    setOnOpen(true);
  };
  const handleDiscountValueChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    const numValue = parseFloat(value);
    setDiscountValue(numValue);
  };

  return (
    <div className="bg-white rounded-md mt-8">
      <h3 className="py-6 px-8 font-medium text-lg">Discounts method</h3>
      <hr />
      <div className="px-8 py-6">
        {appliedDiscount ? (
          <div className="flex justify-between">
            <p className="text-sm">Discount: {appliedDiscount.reason}</p>
            <div className="flex gap-5 items-center">
              <p className="text-sm">-${appliedDiscount.value}</p>
              <EditDiscountDialog
                onOpen={onOpen}
                setOnOpen={setOnOpen}
                discountValue={discountValue}
                setDiscountValue={setDiscountValue}
                discountReason={discountReason}
                setDiscountReason={setDiscountReason}
                handleApplyDiscount={handleApplyDiscount}
              />
              <button
                className="text-red-500 rounded-full p-1 hover:text-red-500/70 cursor-pointer"
                onClick={handleEditDiscountClick}
              >
                <MdOutlineModeEdit />
              </button>
              <div
                className="text-red-500 text-sm cursor-pointer hover:text-red-500/70"
                onClick={() => {
                  setAppliedDiscount(null);
                }}
              >
                <LuTrash />
              </div>
            </div>
          </div>
        ) : (
          <Dialog open={onOpen} onOpenChange={setOnOpen}>
            <DialogTrigger asChild>
              <button
                disabled={!haveItem}
                className={`text-sm ${
                  haveItem ? "text-blue-600" : "text-gray-500"
                }`}
              >
                Add Discount
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>Add discount</DialogHeader>
              <div>
                <label className="text-sm">Discount value</label>
                <div className="relative">
                  <p className="mt-[8px] text-gray-500 ml-3 absolute">$</p>
                  <Input
                    className="pl-6 w-48 rounded-sm"
                    type="number"
                    min={0}
                    value={discountValue}
                    onChange={handleDiscountValueChange}
                  />
                </div>
                <div className="mt-3">
                  <label className="text-sm mt-4">
                    Discount reason (optional, customers will not see this)
                  </label>
                  <Input
                    className="rounded-sm"
                    value={discountReason}
                    onChange={(e) => setDiscountReason(e.target.value)}
                  />
                </div>
                <div className="flex justify-end mt-5">
                  <Button
                    disabled={!discountValue}
                    onClick={handleApplyDiscount}
                  >
                    OK
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
};

export default DiscountComponent;

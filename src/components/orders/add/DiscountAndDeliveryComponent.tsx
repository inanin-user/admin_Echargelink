import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LuTrash } from "react-icons/lu";
import { MdOutlineModeEdit } from "react-icons/md";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  const handleDiscountValueChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    const numValue = parseFloat(value);
    setDiscountValue(numValue);
  };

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

const EditDeliveryDialog = ({
  onOpen,
  setOnOpen,
  deliveryName,
  setDeliveryName,
  deliveryRate,
  setDeliveryRate,
  handleApplyDelivery,
  setOtherDeliveryMethod,
  otherDeliveryMethod,
}: {
  onOpen: boolean;
  setOnOpen: React.Dispatch<React.SetStateAction<boolean>>;
  deliveryName: string;
  setDeliveryName: React.Dispatch<React.SetStateAction<string>>;
  deliveryRate: number;
  setDeliveryRate: React.Dispatch<React.SetStateAction<number>>;
  handleApplyDelivery: () => void;
  setOtherDeliveryMethod: React.Dispatch<React.SetStateAction<boolean>>;
  otherDeliveryMethod: boolean;
}) => {
  const handleValueChange = (value: string) => {
    if (value === "other") {
      setDeliveryName("");
      setOtherDeliveryMethod(true);
    } else {
      setDeliveryName(value);
      setOtherDeliveryMethod(false);
    }
  };

  return (
    <Dialog open={onOpen} onOpenChange={setOnOpen}>
      <DialogContent>
        <DialogHeader>Edit delivery method</DialogHeader>
        <div className="flex justify-between gap-5">
          <div className="w-9/12">
            <label className="text-sm">Name</label>
            <div className="mt-[10px]">
              <Select
                onValueChange={handleValueChange}
                value={otherDeliveryMethod ? "other" : deliveryName}
              >
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder="Select a method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DHL">DHL</SelectItem>
                  <SelectItem value="FedEx">FedEx</SelectItem>
                  <SelectItem value="SF Express">SF Express</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {otherDeliveryMethod && (
                <Input
                  className="mt-3 w-[250px]"
                  placeholder="Other Delivery Method"
                  value={deliveryName}
                  onChange={(e) => {
                    setDeliveryName(e.target.value);
                  }}
                />
              )}
            </div>
          </div>
          <div>
            <label className="text-sm">Rate</label>
            <div className="relative mt-2">
              <p className="mt-[8px] text-gray-500 ml-3 absolute">$</p>
              <Input
                className="pl-6 rounded-sm"
                type="number"
                placeholder="0"
                value={deliveryRate}
                onChange={(e) => {
                  const value = e.target.value;
                  const numValue = parseFloat(value);
                  setDeliveryRate(numValue);
                }}
              />
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            onClick={() => {
              handleApplyDelivery();
              setOnOpen(false);
            }}
            disabled={
              (!deliveryRate && deliveryRate !== 0) || deliveryName.length === 0
            }
          >
            OK
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const DiscountAndDeliveryComponent = ({
  haveItem,
  discountValue,
  setDiscountValue,
  discountReason,
  setDiscountReason,
  setAppliedDiscount,
  appliedDiscount,
  deliveryName,
  setDeliveryName,
  deliveryRate,
  setDeliveryRate,
  appliedDelivery,
  setAppliedDelivery,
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
  deliveryName: string;
  setDeliveryName: React.Dispatch<React.SetStateAction<string>>;
  deliveryRate: number;
  setDeliveryRate: React.Dispatch<React.SetStateAction<number>>;
  appliedDelivery: { name: string; rate: number } | null;
  setAppliedDelivery: React.Dispatch<
    React.SetStateAction<{
      name: string;
      rate: number;
    } | null>
  >;
}) => {
  const [onOpen, setOnOpen] = useState(false);
  const [onOpenDelivery, setOnOpenDelivery] = useState(false);

  const [otherDeliveryMethod, setOtherDeliveryMethod] = useState(false);

  const handleApplyDiscount = () => {
    setAppliedDiscount({ value: discountValue, reason: discountReason });
    setDiscountValue(0);
    setDiscountReason("");
    setOnOpen(false);
  };

  const handleApplyDelivery = () => {
    setAppliedDelivery({ name: deliveryName, rate: deliveryRate });
    setDeliveryName("");
    setDeliveryRate(0);
    setOnOpenDelivery(false);
  };

  const handleEditDiscountClick = () => {
    if (appliedDiscount) {
      setDiscountValue(appliedDiscount.value);
      setDiscountReason(appliedDiscount.reason);
    }
    setOnOpen(true);
  };

  const handleEditDeliveryClick = () => {
    if (appliedDelivery) {
      setDeliveryName(appliedDelivery.name);
      setDeliveryRate(appliedDelivery.rate);
    }
    setOnOpenDelivery(true);
  };

  const handleValueChange = (value: string) => {
    if (value === "other") {
      setDeliveryName("");
      setOtherDeliveryMethod(true);
    } else {
      setDeliveryName(value);
      setOtherDeliveryMethod(false);
    }
  };

  return (
    <div className="bg-white rounded-md mt-8">
      <h3 className="py-6 px-8 font-medium text-lg">
        Discounts and delivery method
      </h3>
      <hr />
      <div className="px-8 py-6 flex flex-col">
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
                } flex`}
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
                    value={discountValue}
                    onChange={(e) => {
                      const value = e.target.value;
                      const numValue = parseFloat(value);
                      setDiscountValue(numValue);
                    }}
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
        {appliedDelivery ? (
          <div className="flex justify-between mt-4">
            <p className="text-sm">Delivery Method: {appliedDelivery.name}</p>
            <div className="flex gap-5 items-center">
              <p className="text-sm">${appliedDelivery.rate}</p>
              <EditDeliveryDialog
                onOpen={onOpenDelivery}
                setOnOpen={setOnOpenDelivery}
                deliveryName={deliveryName}
                setDeliveryName={setDeliveryName}
                deliveryRate={deliveryRate}
                setDeliveryRate={setDeliveryRate}
                handleApplyDelivery={handleApplyDelivery}
                otherDeliveryMethod={otherDeliveryMethod}
                setOtherDeliveryMethod={setOtherDeliveryMethod}
              />
              <button
                className="text-red-500 rounded-full p-1 hover:text-red-500/70 cursor-pointer"
                onClick={handleEditDeliveryClick}
              >
                <MdOutlineModeEdit />
              </button>
              <div
                className="text-red-500 text-sm cursor-pointer hover:text-red-500/70"
                onClick={() => {
                  setAppliedDelivery(null);
                }}
              >
                <LuTrash />
              </div>
            </div>
          </div>
        ) : (
          <Dialog open={onOpenDelivery} onOpenChange={setOnOpenDelivery}>
            <DialogTrigger asChild>
              <button
                disabled={!haveItem}
                className={`mt-4 text-sm ${
                  haveItem ? "text-blue-600" : "text-gray-500"
                } flex`}
              >
                Add Delivery Method
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>Add delivery method</DialogTitle>
              <div className="flex justify-between gap-5">
                <div className="w-9/12">
                  <label className="text-sm">Name</label>
                  <div className="mt-[10px]">
                    <Select onValueChange={handleValueChange}>
                      <SelectTrigger className="w-[250px]">
                        <SelectValue placeholder="Select a method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DHL">DHL</SelectItem>
                        <SelectItem value="FedEx">FedEx</SelectItem>
                        <SelectItem value="SF Express">SF Express</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {otherDeliveryMethod && (
                      <Input
                        className="mt-3 w-[250px]"
                        placeholder="Other Delivery Method"
                        value={deliveryName}
                        onChange={(e) => setDeliveryName(e.target.value)}
                      />
                    )}
                  </div>
                </div>
                <div>
                  <label className="text-sm">Rate</label>
                  <div className="relative mt-2">
                    <p className="mt-[8px] text-gray-500 ml-3 absolute">$</p>
                    <Input
                      className="pl-6 rounded-sm"
                      type="number"
                      value={deliveryRate}
                      onChange={(e) => {
                        const value = e.target.value;
                        const numValue = parseFloat(value);
                        setDeliveryRate(numValue);
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={() => {
                    handleApplyDelivery();
                    setOnOpenDelivery(false);
                  }}
                  disabled={
                    (!deliveryRate && deliveryRate !== 0) ||
                    deliveryName.length === 0
                  }
                >
                  Add
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
};

export default DiscountAndDeliveryComponent;

import { Input } from "@/components/ui/input";
import React, { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PaymentMethodComponent = ({
  // paymentMethod,
  setPaymentMethod,
}: {
  // paymentMethod: string;
  setPaymentMethod: React.Dispatch<React.SetStateAction<string>>;
}) => {
  const [otherPaymentMethod, setOtherPaymentMethod] = useState(""); // Local state for "other"
  const [otherInput, setOtherInput] = useState(false);

  const handleValueChange = (value: string) => {
    if (value === "other") {
      setPaymentMethod(otherPaymentMethod); // Use the value from the input if "other" is selected
      setOtherInput(true);
    } else {
      setPaymentMethod(value); // Set the selected payment method
      setOtherInput(false); // Reset the input state if "other" is selected
    }
    console.log("Selected payment method:", value); // Log the selected value
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setOtherPaymentMethod(event.target.value); // Update the local state for the input
    setPaymentMethod(event.target.value); // Also update the main payment method state
  };

  return (
    <div className="bg-white rounded-md mt-8">
      <h3 className="py-6 px-8 font-medium text-lg">Payment</h3>
      <hr />
      <div className="px-8 py-6">
        <p className="text-sm mb-3">Payment Method</p>
        <Select onValueChange={handleValueChange}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="Select a method" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cash">Cash</SelectItem>
            <SelectItem value="paypal">Paypal</SelectItem>
            <SelectItem value="stripe">Stripe</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
        {otherInput && (
          <Input
            className="mt-2 w-[250px]"
            value={otherPaymentMethod}
            onChange={handleInputChange}
            placeholder="Specify payment method"
          />
        )}
      </div>
    </div>
  );
};

export default PaymentMethodComponent;

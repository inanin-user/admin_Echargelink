"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  HOMEPAGE_ORDER_LABELS,
} from "@/lib/homepageOrder";

interface StoreDisplayOrderFieldProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
}

export default function StoreDisplayOrderField({
  value,
  onChange,
  disabled = false,
}: StoreDisplayOrderFieldProps) {
  return (
    <div className="mt-4">
      <label className="mb-2 block text-sm font-medium">
        Homepage display order
      </label>
      <Select
        value={value ? String(value) : "none"}
        onValueChange={(selected) =>
          onChange(selected === "none" ? null : Number(selected))
        }
        disabled={disabled}
      >
        <SelectTrigger className="w-[220px]">
          <SelectValue placeholder="Not featured" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">Not featured</SelectItem>
          {[1, 2, 3, 4, 5].map((order) => (
            <SelectItem key={order} value={String(order)}>
              {HOMEPAGE_ORDER_LABELS[order]} on homepage
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="mt-1 text-sm text-gray-500">
        Pick 1st to 5th to show this product in the store homepage featured
        section.
      </p>
    </div>
  );
}

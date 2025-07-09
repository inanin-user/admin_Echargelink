"use client";
import React, { useState, useEffect, useRef } from "react";
import debounce from "lodash.debounce";
import { Quotation } from "../../../../types/quotations";

const QuotationCombobox = ({
  quotationNumber,
  setQuotationNumber,
}: {
  quotationNumber: string;
  setQuotationNumber: React.Dispatch<React.SetStateAction<string>>;
}) => {
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const comboBoxRef = useRef<HTMLDivElement | null>(null);

  const fetchResults = async (value: string) => {
    if (value) {
      const response = await fetch(
        `/api/invoices/quotations?query=${encodeURIComponent(value)}`
      );
      const data = await response.json();
      setResults(data.quotations || []);
    } else {
      setResults([]);
    }
  };

  const debouncedFetch = debounce(fetchResults, 300);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuotationNumber(value);
    debouncedFetch(value);
    setIsOpen(value.length > 0);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      comboBoxRef.current &&
      !comboBoxRef.current.contains(event.target as Node)
    ) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelectUser = async (item: Quotation) => {
    setIsOpen(false);

    setQuotationNumber(`${item.quotationNumber}`);
  };

  return (
    <div className="relative w-full mt-2" ref={comboBoxRef}>
      <input
        type="text"
        value={quotationNumber}
        onChange={handleChange}
        // placeholder="Search by email, name, or phone number..."
        className="w-full pl-3 py-1 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {isOpen && results.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 shadow-lg max-h-[300px] overflow-y-auto">
          {results.map((item: Quotation) => (
            <div
              key={item.email}
              className="flex hover:bg-blue-100 cursor-pointer"
              onClick={() => handleSelectUser(item)}
            >
              {/* <div className="flex items-center ml-3">
                <FaUserCircle className="text-2xl" />
              </div> */}
              <div className="p-2">
                <p>{item.title}</p>
                <p className="text-xs text-gray-400">{item.quotationNumber}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuotationCombobox;

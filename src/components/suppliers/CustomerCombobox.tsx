"use client";
import React, { useState, useEffect, useRef } from "react";
import debounce from "lodash.debounce";
import { FaUserCircle } from "react-icons/fa";
import { Customer } from "../../../types/customers";

const CustomerCombobox = ({
  setCustomerInfo,
}: {
  setCustomerInfo: React.Dispatch<React.SetStateAction<Customer>>;
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const comboBoxRef = useRef<HTMLDivElement | null>(null);

  const fetchResults = async (value: string) => {
    if (value) {
      const response = await fetch(
        `/api/orders/users?query=${encodeURIComponent(value)}`
      );
      const data = await response.json();
      setResults(data.users || []);
    } else {
      setResults([]);
    }
  };

  const debouncedFetch = debounce(fetchResults, 300);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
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

  const handleSelectUser = async (item: { email: string; name: string }) => {
    setIsOpen(false);

    // Call the API to check/create customer
    const response = await fetch(`/api/eshop-user?email=${item.email}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const customerInfo = await response.json();

    setCustomerInfo({
      name: {
        english: customerInfo.name,
        chinese: "",
      },
      email: customerInfo.email,
      phoneNumber: customerInfo.phoneNumber,
      address: {
        english: "",
        chinese: "",
      },
      additionalContact: []
    });
  };

  return (
    <div className="relative w-full mt-2" ref={comboBoxRef}>
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder="Search by email, name, or phone number..."
        className="w-full pl-3 py-1 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {isOpen && results.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 shadow-lg">
          {results.map((item: { email: string; name: string }) => (
            <div
              key={item.email}
              className="flex hover:bg-blue-100 cursor-pointer"
              onClick={() => handleSelectUser(item)}
            >
              <div className="flex items-center ml-3">
                <FaUserCircle className="text-2xl" />
              </div>
              <div className="p-2">
                <p>{item.name}</p>
                <p className="text-xs text-gray-400">{item.email}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerCombobox;

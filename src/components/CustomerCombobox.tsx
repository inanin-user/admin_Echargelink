"use client";
import React, { useState, useEffect, useRef } from "react";
import debounce from "lodash.debounce";
import { FaUserCircle } from "react-icons/fa";
import { User } from "../../types/orders";
import { Customer } from "../../types/customers";
import Image from "next/image";

const CustomerCombobox = ({
  setCustomerInfo,
}: {
  setCustomerInfo: React.Dispatch<React.SetStateAction<Customer>>;
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [customerResults, setCustomerResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const comboBoxRef = useRef<HTMLDivElement | null>(null);

  console.log(customerResults);

  const fetchResults = async (value: string) => {
    if (value) {
      const response = await fetch(
        `/api/orders/users?query=${encodeURIComponent(value)}`
      );
      const data = await response.json();
      setResults(data.users || []);
      setCustomerResults(data.customers || []);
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

  const handleSelectUser = async (item: User | Customer) => {
    setIsOpen(false);

    // Call the API to check/create customer
    const response = await fetch("/api/orders/customers/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: item.email }),
    });

    const customerInfo = await response.json();

    setCustomerInfo({
      name: {
        english: customerInfo.name.english,
        chinese: customerInfo.name.chinese,
      },
      email: customerInfo.email,
      phoneNumber: customerInfo.phoneNumber,
      address: {
        english: customerInfo.address.english,
        chinese: customerInfo.address.chinese,
      },
      additionalContact: customerInfo.additionalContact,
      customerImage: customerInfo.customerImage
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
      {isOpen && (results.length > 0 || customerResults.length > 0) && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 shadow-lg max-h-[300px] overflow-y-auto">
          {results.map((item: User) => (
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
          {customerResults.length > 0 && (
            <p className="ml-3 my-2">Existing customers in admin</p>
          )}
          {customerResults.map((item: Customer) => (
            <div
              key={item.email}
              className="flex hover:bg-blue-100 cursor-pointer"
              onClick={() => handleSelectUser(item)}
            >
              <div className="flex items-center ml-3">
                {item.customerImage ? (
                  <Image
                    src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/customers/${item.customerImage}`}
                    height="25"
                    width="25"
                    alt="customer image"
                    className="rounded-full"
                  />
                ) : (
                  <FaUserCircle className="text-2xl" />
                )}
              </div>
              <div className="p-2">
                <p>{item.name.english}</p>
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

"use client";
import React, { useState, useEffect, useRef } from "react";
import debounce from "lodash.debounce";
import { FaUserCircle } from "react-icons/fa";
import { Customer } from "../../../types/customers";
import { Supplier } from "../../../types/suppliers";
import { RecipientType } from "../../../types/newsletter";
import { Prospect } from "../../../types/prospects";

const ItemComponent = ({
  item,
  handleSelectUser,
  setRecipients,
}: {
  item: Supplier | Customer | Prospect;
  handleSelectUser: (
    item: Supplier | Customer | Prospect,
    setRecipients: React.Dispatch<React.SetStateAction<RecipientType>>
  ) => Promise<void>;
  setRecipients: React.Dispatch<React.SetStateAction<RecipientType>>;
}) => {
  return (
    <div
      key={item.email}
      className="flex hover:bg-blue-100 cursor-pointer"
      onClick={() => handleSelectUser(item, setRecipients)}
    >
      <div className="flex items-center ml-3">
        <FaUserCircle className="text-2xl" />
      </div>
      <div className="p-2">
        <p>{item.name.english}</p>
        <p className="text-xs text-gray-400">{item.email}</p>
      </div>
    </div>
  );
};
const SearchCustomerSupplier = ({
  setRecipients,
}: {
  setRecipients: React.Dispatch<React.SetStateAction<RecipientType>>;
}) => {
  const [query, setQuery] = useState("");
  const [prospectResults, setProspectResults] = useState([]);
  const [supplierResults, setSupplierResults] = useState([]);
  const [customerResults, setCustomerResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const comboBoxRef = useRef<HTMLDivElement | null>(null);

  const fetchResults = async (value: string) => {
    if (value) {
      const response = await fetch(
        `/api/newsletter/search?query=${encodeURIComponent(value)}`
      );
      const data = await response.json();
      setSupplierResults(data.suppliers || []);
      setCustomerResults(data.customers || []);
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

  const handleSelectUser = async (
    item: Supplier | Customer | Prospect,
    setRecipients: React.Dispatch<React.SetStateAction<RecipientType>>
  ) => {
    setIsOpen(false);

    setRecipients((prev) => {
      // If customList doesn't exist or email is not in the list, add it
      if (!prev.customList?.includes(item.email)) {
        return {
          ...prev,
          customList: [...(prev.customList || []), item.email],
        };
      }
      return prev; // Return unchanged if email already exists
    });
  };

  return (
    <div className="relative w-full mt-5" ref={comboBoxRef}>
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder="Search by email, name, or phone number..."
        className="w-full pl-3 py-1 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {isOpen &&
        (customerResults.length > 0 ||
          supplierResults.length > 0 ||
          prospectResults.length > 0) && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 shadow-lg max-h-[300px] overflow-y-auto">
            {prospectResults.length > 0 && (
              <p className="ml-3 my-2">Prospects</p>
            )}
            {prospectResults.map((item: Prospect) => (
              <ItemComponent
                item={item}
                handleSelectUser={handleSelectUser}
                setRecipients={setRecipients}
              />
            ))}
            {customerResults.length > 0 && (
              <p className="ml-3 my-2">Customers</p>
            )}
            {customerResults.map((item: Customer) => (
              <ItemComponent
                item={item}
                handleSelectUser={handleSelectUser}
                setRecipients={setRecipients}
              />
            ))}
            {supplierResults.length > 0 && (
              <p className="ml-3 my-2">Suppliers</p>
            )}
            {supplierResults.map((item: Supplier) => (
              <ItemComponent
                item={item}
                handleSelectUser={handleSelectUser}
                setRecipients={setRecipients}
              />
            ))}
          </div>
        )}
    </div>
  );
};

export default SearchCustomerSupplier;

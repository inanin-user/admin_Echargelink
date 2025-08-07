"use client";
import React, { useState, useEffect, useRef } from "react";
import debounce from "lodash.debounce";
import { FaUserCircle } from "react-icons/fa";
import { User } from "../../types/orders";
import { Stakeholder } from "../../types/stakeholders";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

const StakeholderCombobox = ({
  setStakeholderInfo,
  selectedType,
}: {
  setStakeholderInfo: React.Dispatch<React.SetStateAction<Stakeholder>>;
  selectedType: string | null; // Optional filter for stakeholder type
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [stakeholderResults, setStakeholderResults] = useState<Stakeholder[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const comboBoxRef = useRef<HTMLDivElement | null>(null);

  const fetchResults = async (value: string) => {
    if (value) {
      // Build query params including optional type filter
      let queryParams = `query=${encodeURIComponent(value)}`;
      if (selectedType) {
        queryParams += `&type=${encodeURIComponent(selectedType)}`;
      }
      
      const response = await fetch(`/api/stakeholders/search?${queryParams}`);
      const data = await response.json();
      setResults(data.users || []);
      setStakeholderResults(data.stakeholders || []);
    } else {
      setResults([]);
      setStakeholderResults([]);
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

  const handleSelectUser = async (item: User | Stakeholder) => {
    setIsOpen(false);
    setQuery("");

    if ('type' in item) {
      // It's already a stakeholder
      setStakeholderInfo(item as Stakeholder);
    } else {
      // It's a user, we need to create a stakeholder
      const response = await fetch("/api/stakeholders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          email: item.email,
          name: {
            english: item.name,
            chinese: "",
          },
          type: selectedType || "customer", // Default to customer if no type is specified
        }),
      });

      const stakeholderInfo = await response.json();
      setStakeholderInfo(stakeholderInfo.stakeholder);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'customer':
        return 'bg-blue-100 text-blue-800';
      case 'supplier':
        return 'bg-green-100 text-green-800';
      case 'prospect':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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
      {isOpen && (results.length > 0 || stakeholderResults.length > 0) && (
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
          {stakeholderResults.length > 0 && (
            <p className="ml-3 my-2">Existing stakeholders</p>
          )}
          {stakeholderResults.map((item: Stakeholder) => (
            <div
              key={item.email}
              className="flex hover:bg-blue-100 cursor-pointer items-center"
              onClick={() => handleSelectUser(item)}
            >
              <div className="flex items-center ml-3">
                {item.image ? (
                  <Image
                    src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/stakeholders/${item.image}`}
                    height="25"
                    width="25"
                    alt="stakeholder image"
                    className="rounded-full"
                  />
                ) : (
                  <FaUserCircle className="text-2xl" />
                )}
              </div>
              <div className="p-2 flex-grow">
                <p>{item.name.english}</p>
                <p className="text-xs text-gray-400">{item.email}</p>
              </div>
              <div className="mr-3">
                <Badge className={`capitalize ${getTypeColor(item.type)}`}>
                  {item.customType || item.type}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StakeholderCombobox; 
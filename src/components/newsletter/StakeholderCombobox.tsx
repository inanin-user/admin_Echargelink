"use client";
import React, { useState, useEffect, useRef } from "react";
import debounce from "lodash.debounce";
import { FaUserCircle } from "react-icons/fa";
import { Stakeholder } from "../../../types/stakeholders";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

const StakeholderCombobox = ({
  setRecipients,
  selectedType,
}: {
  setRecipients: React.Dispatch<React.SetStateAction<string[]>>;
  selectedType: string | null; // Optional filter for stakeholder type
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [stakeholderResults, setStakeholderResults] = useState<Stakeholder[]>(
    []
  );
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

  const handleSelectUser = async (item: Stakeholder) => {
    setIsOpen(false);
    setQuery("");

    setRecipients((prev) => [...prev, item.email]);
  };

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "customer":
        return "bg-blue-100 text-blue-800";
      case "supplier":
        return "bg-green-100 text-green-800";
      case "prospect":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleAddManualEmail = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && query.trim() && query.includes("@")) {
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailRegex.test(query)) {
        setRecipients((prev) => [...prev, query.trim()]);
        setQuery("");
        setIsOpen(false);
      }
    }
  };

  return (
    <div className="relative w-full mt-2" ref={comboBoxRef}>
      <input
        type="text"
        value={query}
        onChange={handleChange}
        onKeyDown={handleAddManualEmail}
        placeholder="Search stakeholders or type email address and press Enter"
        className="w-full pl-3 py-1 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {isOpen && (results.length > 0 || stakeholderResults.length > 0) && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 shadow-lg max-h-[300px] overflow-y-auto">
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

import React from "react";
import { IoIosSearch } from "react-icons/io";
import { Input } from "./ui/input";

const AddItemSearchBar = ({search, setSearch}: {
    search: string,  // State for search input
    setSearch: React.Dispatch<React.SetStateAction<string>>
  
}) => {
  return (
    <div className="relative w-full">
      <IoIosSearch className="text-2xl absolute mt-2 ml-2 text-gray-700" />
      <Input
        placeholder="Filter Products"
        className="max-w-sm pl-10"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
    </div>
  );
};

export default AddItemSearchBar;

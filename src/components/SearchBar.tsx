import React from "react";
import { IoIosSearch } from "react-icons/io";
import { Input } from "./ui/input";

const SearchBar = ({ value, placeholder, onChange }: {
    value?: string | number | readonly string[] | undefined;
    placeholder: string
    onChange: React.ChangeEventHandler<HTMLInputElement> | undefined
}) => {
  return (
    <div className="relative w-full">
      <IoIosSearch className="text-2xl absolute mt-2 ml-2 text-gray-700" />
      <Input
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="max-w-sm pl-10"
      />
    </div>
  );
};

export default SearchBar;

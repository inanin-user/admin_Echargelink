"use client";
import React from "react";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import { Button } from "../ui/button";
// import { IoIosArrowDown } from "react-icons/io";
import QuotationList from "./QuotationList";

const QuotationsComponent = () => {
  // const MoreActionsDropdownMenu = () => {
  //   return (
  //     <DropdownMenu>
  //       <DropdownMenuTrigger asChild>
  //         <Button className="gap-2" variant="outline">
  //           More Actions
  //           <IoIosArrowDown />
  //         </Button>
  //       </DropdownMenuTrigger>
  //       <DropdownMenuContent className="px-4 py-3">
  //         <DropdownMenuItem className="cursor-pointer gap-2">
  //           Manage items and services
  //         </DropdownMenuItem>
  //         <DropdownMenuItem className="cursor-pointer gap-2">
  //           Accept Payments
  //         </DropdownMenuItem>
  //         <DropdownMenuItem className="cursor-pointer gap-2">
  //           Edit business info
  //         </DropdownMenuItem>
  //         <DropdownMenuSeparator />
  //         <DropdownMenuItem className="cursor-pointer gap-2">
  //           Update Settings
  //         </DropdownMenuItem>
  //       </DropdownMenuContent>
  //     </DropdownMenu>
  //   );
  // };
  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <QuotationList />
    </div>
  );
};

export default QuotationsComponent;

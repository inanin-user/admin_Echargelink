"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "./DataTable";
import { SkeletonTable } from "./SkeletonTable";
import { InventoryLog } from "../../../types/inventoryInOut";

const InventoryInOutComponent = () => {
  const [data, setData] = useState<InventoryLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInventoryLogs = async () => {
      try {
        const response = await fetch("/api/inventory/logs");
        const data = await response.json();
        setData(data);
      } catch (error) {
        console.error("Error fetching inventory logs:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInventoryLogs();
  }, []);

  return (
    <div>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Inventory In/Out
          <span className="text-gray-500"> {data.length}</span>
        </h1>
      </div>
      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <div className="p-8 bg-white rounded-lg mt-8">
          <DataTable data={data} />
        </div>
      )}
    </div>
  );
};

export default InventoryInOutComponent;

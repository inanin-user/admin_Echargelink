"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { toast } from "@/hooks/use-toast";
import { SkeletonTable } from "../SkeletonTable";
import { Stakeholder } from "../../../types/stakeholders";
import AddStakeholderDialog from "./AddStakeholderDialog";
import EditStakeholderDialog from "./EditStakeholderDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Button } from "../ui/button";
import StakeholderTypeManager from "./StakeholderTypeManager";

const StakeholdersComponent = () => {
  const [data, setData] = useState<Stakeholder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStakeholder, setSelectedStakeholder] =
    useState<Stakeholder | null>(null);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [stakeholderTypes, setStakeholderTypes] = useState<string[]>([]);
  const [isTypeManagerOpen, setIsTypeManagerOpen] = useState(false);

  console.log(stakeholderTypes);

  const fetchStakeholders = async (type?: string) => {
    setIsLoading(true);
    try {
      const url =
        type && type !== "all"
          ? `/api/stakeholders?type=${type}`
          : "/api/stakeholders";

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to fetch stakeholders");
      }
      const result = await response.json();
      setData(result.stakeholders);
    } catch (error) {
      console.error("Error fetching stakeholders:", error);
      toast({
        title: "Error fetching stakeholders",
        description: "Failed to load stakeholders. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStakeholderTypes = async () => {
    try {
      const response = await fetch("/api/stakeholder-types");
      if (!response.ok) {
        throw new Error("Failed to fetch stakeholder types");
      }
      const result = await response.json();
      // Combine default types with custom types
      setStakeholderTypes([...result.types.map((type: any) => type.name)]);
    } catch (error) {
      console.error("Error fetching stakeholder types:", error);
    }
  };

  useEffect(() => {
    fetchStakeholderTypes();
    fetchStakeholders();
  }, []);

  useEffect(() => {
    if (activeTab !== "all") {
      fetchStakeholders(activeTab);
    } else {
      fetchStakeholders();
    }
  }, [activeTab]);

  const multiColumnFilterFn: FilterFn<Stakeholder> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.name.english} ${row.original.email} ${row.original.phoneNumber} ${row.original.address}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Stakeholder>[] = [
    {
      accessorKey: "name",
      header: "Name",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const name: {
          english: string;
          chinese: string;
        } = row.getValue("name");
        return (
          <div>
            {name.english && name.chinese
              ? `${name.english} (${name.chinese})`
              : name.english || name.chinese}
          </div>
        );
      },
    },
    {
      accessorKey: "type",
      header: "Type",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const type: string = row.getValue("type");
        const customType: string = row.original.customType || "";
        return <div className="capitalize">{customType || type}</div>;
      },
    },
    {
      accessorKey: "phoneNumber",
      header: "Phone Number",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const phoneNumber: string = row.getValue("phoneNumber");
        return phoneNumber;
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const email: string = row.getValue("email");
        return email;
      },
    },
    {
      accessorKey: "address",
      header: "Address",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const address: {
          english: string;
          chinese: string;
        } = row.getValue("address");
        return (
          <div>
            {address.english && address.chinese
              ? `${address.english} (${address.chinese})`
              : address.english || address.chinese}
          </div>
        );
      },
    },
  ];

  const handleRowClick = (stakeholder: Stakeholder) => {
    setSelectedStakeholder(stakeholder);
    setEditDialogOpen(true);
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between items-center">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Stakeholders <span className="text-gray-500">{data.length}</span>
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsTypeManagerOpen(true)}>
            Manage Types
          </Button>
          <AddStakeholderDialog
            fetchStakeholders={fetchStakeholders}
            stakeholderTypes={stakeholderTypes}
          />
        </div>
      </div>

      <Tabs
        defaultValue="all"
        className="mt-6"
        value={activeTab}
        onValueChange={setActiveTab}
      >
        <TabsList className="grid grid-cols-5 mb-4">
          <TabsTrigger value="all">All</TabsTrigger>
          {stakeholderTypes.slice(0, 4).map((type) => (
            <TabsTrigger key={type} value={type} className="capitalize">
              {type}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="p-0">
          {renderContent()}
        </TabsContent>

        {stakeholderTypes.map((type) => (
          <TabsContent key={type} value={type} className="p-0">
            {renderContent()}
          </TabsContent>
        ))}
      </Tabs>

      {selectedStakeholder && (
        <EditStakeholderDialog
          stakeholderInfo={selectedStakeholder}
          setStakeholderInfo={setSelectedStakeholder}
          open={isEditDialogOpen}
          setOpen={setEditDialogOpen}
          fetchStakeholders={() =>
            fetchStakeholders(activeTab !== "all" ? activeTab : undefined)
          }
          stakeholderTypes={stakeholderTypes}
        />
      )}

      <StakeholderTypeManager
        open={isTypeManagerOpen}
        setOpen={setIsTypeManagerOpen}
        stakeholderTypes={stakeholderTypes} // Only custom types
        fetchStakeholderTypes={fetchStakeholderTypes}
        fetchStakeholders={fetchStakeholders}
      />
    </div>
  );

  function renderContent() {
    return isLoading ? (
      <div className="p-8 bg-white rounded-lg">
        <SkeletonTable />
      </div>
    ) : (
      <div className="p-8 bg-white rounded-lg">
        <DataTable columns={columns} data={data} onRowClick={handleRowClick} />
      </div>
    );
  }
};

export default StakeholdersComponent;

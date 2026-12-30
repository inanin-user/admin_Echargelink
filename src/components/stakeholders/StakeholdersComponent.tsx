"use client";
import React, { useEffect, useState } from "react";
import { DataTable as StakeholderDataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { toast } from "@/hooks/use-toast";
import { SkeletonTable } from "../SkeletonTable";
import { Stakeholder } from "../../../types/stakeholders";
import AddStakeholderDialog from "./AddStakeholderDialog";
import EditStakeholderDialog from "./EditStakeholderDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Button } from "../ui/button";
import StakeholderTypeManager from "./StakeholderTypeManager";
import { User } from "../../../types/frontendUsers";
import { DataTable as MembersDataTable } from "../members/DataTable";
import EditMemberDialog from "../members/EditMemberDialog";

const StakeholdersComponent = () => {
  const [data, setData] = useState<Stakeholder[]>([]);
  const [membersData, setMembersData] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStakeholder, setSelectedStakeholder] =
    useState<Stakeholder | null>(null);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("customer");
  const [stakeholderTypes, setStakeholderTypes] = useState<string[]>([]);
  const [isTypeManagerOpen, setIsTypeManagerOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<User | null>(null);
  const [isEditMemberDialogOpen, setEditMemberDialogOpen] = useState(false);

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

  const fetchMembers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/members");
      if (!response.ok) {
        throw new Error("Failed to fetch members");
      }
      const result = await response.json();
      setMembersData(result.users);
    } catch (error) {
      console.error("Error fetching members:", error);
      toast({
        title: "Error fetching members",
        description: "Failed to load members. Please try again.",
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
      // Combine default types with custom types and add "member"
      setStakeholderTypes([...result.types.map((type: any) => type.name), "member"]);
    } catch (error) {
      console.error("Error fetching stakeholder types:", error);
    }
  };

  useEffect(() => {
    fetchStakeholderTypes();
    fetchStakeholders();
  }, []);

  useEffect(() => {
    if (activeTab === "member") {
      fetchMembers();
    } else {
      fetchStakeholders(activeTab);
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

  console.log("rows: " + JSON.stringify(data, null, 2));

  console.log(
    "columns:",
    columns.map((col, index) => ({
      index,
      accessorKey: "accessorKey" in col ? col.accessorKey : undefined,
      id: col.id,
      header: typeof col.header === "string" ? col.header : typeof col.header,
      hasFilterFn: typeof col.filterFn === "function",
      hasCell: typeof col.cell === "function",
    }))
  );

  // Member columns definition
  const memberColumns: ColumnDef<User>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => {
        const name: string = row.getValue("name");
        return <div>{name}</div>;
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => {
        const email: string = row.getValue("email");
        return email;
      },
    },
    {
      accessorKey: "phoneNumber",
      header: "Phone Number",
      cell: ({ row }) => {
        const phoneNumber: string = row.getValue("phoneNumber");
        return phoneNumber;
      },
    },
    {
      accessorKey: "points",
      header: "Points",
      cell: ({ row }) => {
        const points: number = row.getValue("points");
        return points;
      },
    },
  ];

  const handleRowClick = (stakeholder: Stakeholder) => {
    setSelectedStakeholder(stakeholder);
    setEditDialogOpen(true);
  };

  const handleMemberRowClick = (member: User) => {
    setSelectedMember(member);
    setEditMemberDialogOpen(true);
  };

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between items-center">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Stakeholders <span className="text-gray-500">{activeTab === "member" ? membersData.length : data.length}</span>
        </h1>
        <div className="flex gap-2">
          {activeTab !== "member" && (
            <AddStakeholderDialog
              fetchStakeholders={fetchStakeholders}
              stakeholderTypes={stakeholderTypes.filter(type => type !== "member")}
            />
          )}
        </div>
      </div>

      <Tabs
        defaultValue="customer"
        className="mt-6"
        value={activeTab}
        onValueChange={setActiveTab}
      >
        <TabsList className="grid grid-cols-5 mb-4">
          {stakeholderTypes.slice(0, 5).map((type) => (
            <TabsTrigger key={type} value={type} className="capitalize">
              {type}
            </TabsTrigger>
          ))}
        </TabsList>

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
          fetchStakeholders={() => fetchStakeholders(activeTab)}
          stakeholderTypes={stakeholderTypes}
        />
      )}

      {selectedMember && (
        <EditMemberDialog
          memberInfo={selectedMember}
          setMemberInfo={setSelectedMember}
          open={isEditMemberDialogOpen}
          setOpen={setEditMemberDialogOpen}
          fetchMembers={fetchMembers}
        />
      )}

      {/* <StakeholderTypeManager
        open={isTypeManagerOpen}
        setOpen={setIsTypeManagerOpen}
        stakeholderTypes={stakeholderTypes} // Only custom types
        fetchStakeholderTypes={fetchStakeholderTypes}
        fetchStakeholders={fetchStakeholders}
      /> */}
    </div>
  );

  function renderContent() {
    if (isLoading) {
      return (
        <div className="p-8 bg-white rounded-lg">
          <SkeletonTable />
        </div>
      );
    }

    if (activeTab === "member") {
      return (
        <div className="p-8 bg-white rounded-lg">
          {/* Use DataTable with explicit generic type parameters */}
          <MembersDataTable
            columns={memberColumns} 
            data={membersData}
            onRowClick={handleMemberRowClick}
          />
        </div>
      );
    }
    
    return (
      <div className="p-8 bg-white rounded-lg">
        <StakeholderDataTable columns={columns} data={data} onRowClick={handleRowClick} />
      </div>
    );
  }
};

export default StakeholdersComponent;

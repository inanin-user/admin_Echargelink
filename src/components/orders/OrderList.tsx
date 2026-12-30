"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
// import { useRouter } from "next/navigation";
import { SkeletonTable } from "./SkeletonTable";
import { Order, IProduct } from "../../../types/orders";
import { format } from "date-fns";
import AddOrderButton from "./AddOrderButton";
import OrderDropdown from "./OrderDropdown";

const OrderList = () => {
  const [data, setData] = useState<Order[]>([]);
  // const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // const [isAlertOpen, setIsAlertOpen] = useState(false);

  // const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);

  console.log(data);
  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/orders");
      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }
      const result = await response.json();
      setData(result.orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast({
        title: "Error fetching orders",
        description: "Failed to load orders. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);

    // Check if the date is valid
    if (isNaN(date.getTime())) {
      console.error("Invalid date:", dateString);
      return "Invalid date"; // Return a fallback string or handle the error as needed
    }

    return format(date, "MMM dd, yyyy, h:mm a");
  };

  const multiColumnFilterFn: FilterFn<Order> = (row, columnId, filterValue) => {
    const searchableRowContent = `${row.original.name.english} ${row.original.phoneNumber} ${row.original.total} ${row.original.orderNumber}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<Order>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          className="rounded-[5px]"
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          className="rounded-[5px]"
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },

    {
      accessorKey: "orderNumber",
      filterFn: multiColumnFilterFn,
      header: "Order",
      cell: ({ row }) => {
        const orderNumber: number = row.getValue("orderNumber");

        return <div>#{orderNumber}</div>;
      },
    },

    {
      accessorKey: "createdAt",
      header: "Date created",
      cell: ({ row }) => {
        const createdAt: string = row.getValue("createdAt");
        return formatDate(createdAt);
      },
    },
    {
      accessorKey: "name",
      filterFn: multiColumnFilterFn,
      header: "Customer",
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
      accessorKey: "paid",
      header: "Payment",
      cell: ({ row }) => {
        const paid: boolean = row.getValue("paid");
        if (row.original.void) {
          return (
            <div className="w-20 bg-gray-500 text-white text-center py-1 text-xs">
              Void
            </div>
          );
        }
        return paid ? (
          <div className="w-20 bg-green-200 text-center py-1 text-xs">Paid</div>
        ) : (
          <div className="w-20 bg-red-200 text-center py-1 text-xs">Unpaid</div>
        );
      },
    },
    {
      accessorKey: "fulfillment",
      header: "Fulfillment",
      cell: ({ row }) => {
        const fulfillment: boolean = row.getValue("fulfillment");
        if (row.original.void) {
          return (
            <div className="w-20 bg-gray-500 text-white text-center py-1 text-xs">
              Void
            </div>
          );
        }
        return fulfillment ? (
          <div className="w-20 bg-green-200 text-center py-1 text-xs">
            Fulfilled
          </div>
        ) : (
          <div className="w-20 bg-red-200 text-center py-1 text-xs">
            Unfulfilled
          </div>
        );
      },
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => {
        const rawTotal: number = row.getValue("total");
        const numericTotal =
          typeof rawTotal === "number"
            ? rawTotal
            : Number(String(rawTotal ?? 0).replace(/,/g, ""));
        return `$${numericTotal.toFixed(2)}`;
      },
    },
    {
      accessorKey: "products",
      header: "Items",
      cell: ({ row }) => {
        const items: IProduct[] = row.getValue("products");
        return items.length;
      },
    },
    {
      accessorKey: "option",
      header: "",
      cell: ({ row }) => {
        if (!row.original.void) {
          return (
            <OrderDropdown
              id={row.original._id}
              // fetchQuotations={fetchQuotations}
              orderNumber={row.original.orderNumber}
              fetchProducts={fetchProducts}
            />
          );
        }
      },
    },
    // {
    //   id: "actions",
    //   cell: ({ row }) => (
    //     <div className="flex gap-2 justify-end">
    //       <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
    //         <AlertDialogTrigger asChild>
    //           <Button
    //             variant="outline"
    //             className="p-3 rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
    //             onClick={() => setSelectedIds([row.original._id])}
    //           >
    //             <HiOutlineTrash />
    //           </Button>
    //         </AlertDialogTrigger>
    //         <AlertDialogContent>
    //           <AlertDialogHeader>
    //             <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
    //             <AlertDialogDescription>
    //               This action cannot be undone. This will permanently delete{" "}
    //               {selectedIds.length === 1
    //                 ? "the selected product"
    //                 : `${selectedIds.length} selected products`}
    //               .
    //             </AlertDialogDescription>
    //           </AlertDialogHeader>
    //           <AlertDialogFooter>
    //             <AlertDialogCancel>Cancel</AlertDialogCancel>
    //             <AlertDialogAction onClick={() => handleDelete(selectedIds)}>
    //               Continue
    //             </AlertDialogAction>
    //           </AlertDialogFooter>
    //         </AlertDialogContent>
    //       </AlertDialog>
    //     </div>
    //   ),
    // },
  ];

  // const handleDelete = async (ids: string[]) => {
  //   try {
  //     // First, fetch the products to get their image filenames
  //     const productsToDelete = data.filter((product) =>
  //       ids.includes(product._id)
  //     );

  //     // Delete the products
  //     const response = await fetch("/api/products", {
  //       method: "DELETE",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({ ids }),
  //     });

  //     if (response.ok) {
  //       const result = await response.json();
  //     }
  //   } catch (error) {
  //     console.error("Error deleting products:", error);
  //     toast({
  //       title: "Error deleting products",
  //       variant: "destructive",
  //     });
  //   } finally {
  //     setIsAlertOpen(false);
  //     setSelectedIds([]);
  //   }
  // };

  return (
    <>
      <div className="flex justify-between">
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Orders <span className="text-gray-500">{data.length}</span>
        </h1>
        <AddOrderButton />
      </div>
      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <div className="p-8 bg-white rounded-lg mt-8">
          <DataTable
            columns={columns}
            data={data}
            // onDelete={(ids) => {
            // setSelectedIds(ids);
            // setIsAlertOpen(true);
            // }}
          />
        </div>
      )}
    </>
  );
};

export default OrderList;

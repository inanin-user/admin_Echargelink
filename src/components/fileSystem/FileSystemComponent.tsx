"use client";
import { useToast } from "@/hooks/use-toast";
import React, { useEffect, useState } from "react";
import { SkeletonTable } from "../SkeletonTable";
import { DataTable } from "./DataTable";
import { ColumnDef, FilterFn } from "@tanstack/react-table";
import { FileList } from "../../../types/fileSystem";
import { Checkbox } from "../ui/checkbox";
import { FcDownload, FcFile, FcFolder } from "react-icons/fc";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { IoTrashOutline } from "react-icons/io5";

const FileSystemComponent = ({ id }: { id: string }) => {
  const { toast } = useToast();
  const [filePath, setFilePath] = useState(`/`);
  const [fileList, setFileList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const formatTime = (timestamp: string) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const isThisYear = date.getFullYear() === now.getFullYear();

    if (isToday) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else {
      return date.toLocaleString([], {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
    }
  };

  const multiColumnFilterFn: FilterFn<FileList> = (
    row,
    columnId,
    filterValue
  ) => {
    const searchableRowContent = `${row.original.size} ${row.original.name}`;
    return searchableRowContent
      .toLowerCase()
      .includes(filterValue.toLowerCase());
  };

  const columns: ColumnDef<FileList>[] = [
    {
      accessorKey: "name",
      header: "Name",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const name = row.original.name;
        const isDirectory = row.original.isDirectory;
        return (
          <div className="flex gap-3 items-center">
            {isDirectory ? (
              <FcFolder className="text-3xl" />
            ) : (
              <FcFile className="text-3xl" />
            )}
            <p>{name}</p>
          </div>
        );
      },
    },
    {
      accessorKey: "lastModified",
      header: "Date Modified",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const dateModified = formatTime(row.original.lastModified);
        return dateModified;
      },
    },
    {
      accessorKey: "size",
      header: "Size",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const bytes = row.original.size;

        // Convert bytes to human-readable format
        const convertBytes = (bytes: number) => {
          const units = ["Bytes", "KB", "MB", "GB", "TB"];
          let unitIndex = 0;
          let size = bytes;

          while (size >= 1024 && unitIndex < units.length - 1) {
            size /= 1024;
            unitIndex++;
          }

          return `${size.toFixed(2)} ${units[unitIndex]}`;
        };

        return convertBytes(bytes);
      },
    },
    {
      header: " ",
      filterFn: multiColumnFilterFn,
      cell: ({ row }) => {
        const handleDownload = async () => {
          try {
            const response = await fetch("/api/filesystem/download", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                path: `${filePath}${row.original.name}`,
              }),
            });

            if (!response.ok) {
              toast({
                title: "Error downloading file",
                description: "Failed to download the file",
                variant: "destructive",
              });
            }

            // Get the blob from the response
            const blob = await response.blob();

            // Create a URL for the blob
            const url = window.URL.createObjectURL(blob);

            // Create a temporary anchor element
            const a = document.createElement("a");
            a.href = url;
            a.download = row.original.name; // Set the download filename

            // Append to document, click, and cleanup
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
          } catch (error) {
            console.error("Download error:", error);
            toast({
              title: "Error downloading file",
              description: "Failed to download the file",
              variant: "destructive",
            });
          }
        };

        return (
          <div className="flex justify-end gap-3">
            {!row.original.isDirectory && (
              <div
                className="rounded-full hover:bg-blue-200 w-fit p-1 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation(); // Prevent row click event from triggering
                  handleDownload();
                }}
              >
                <FcDownload className="text-2xl" />
              </div>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <div
                  className="rounded-full hover:bg-red-200 w-fit p-1 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation(); // This will stop the event from propagating to parent elements
                  }}
                >
                  <IoTrashOutline className="text-2xl text-red-600" />
                </div>
              </AlertDialogTrigger>
              <div onClick={(e) => e.stopPropagation()}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete{" "}
                      {row.original.name}.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={(e) => e.stopPropagation()}>
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFiles(
                          row.original.name,
                          row.original.isDirectory
                        );
                      }}
                    >
                      Continue
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </div>
            </AlertDialog>
          </div>
        );
      },
    },
  ];

  const fetchFiles = async () => {
    try {
      console.log(filePath);
      const response = await fetch("/api/filesystem/get-files", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ path: filePath }),
      });

      const data = await response.json();
      if (!response.ok) {
        toast({
          title: "Error fetching files",
          description: data.error,
          variant: "destructive",
        });
      }
      console.log(data);
      setFileList(data);
    } catch (error) {
      console.error("Error fetching files:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [filePath]);

  const handleDeleteFiles = async (filename: string, isDirectory: boolean) => {
    try {
      const response = await fetch("/api/filesystem/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          path: `${filePath}${filename}`,
          isDirectory,
        }),
      });

      if (response.ok) {
        toast({
          title: "File deleted successfully",
          description: `${filename} has been deleted`,
        });
        fetchFiles();
      } else {
        toast({
          title: "Error deleting file",
          description: "Failed to delete the file",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Error deleting file:", err);
      toast({
        title: "Error deleting file",
        description: "Failed to delete the file",
        variant: "destructive",
      });
    }
  };

  return (
    <div className=" bg-gray-25 md:p-8 pt-8 xl:py-12">
      
        <h1 className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold md:text-left text-center">
          Document Management System
        </h1>
      
      {isLoading ? (
        <div className="p-8 bg-white rounded-lg mt-8">
          <SkeletonTable />
        </div>
      ) : (
        <div className="p-4 md:p-8 bg-white rounded-lg mt-8">
          <DataTable
            columns={columns}
            data={fileList}
            filePath={filePath}
            setFilePath={setFilePath}
            fetchFiles={fetchFiles}
          />
        </div>
      )}
    </div>
  );
};

export default FileSystemComponent;

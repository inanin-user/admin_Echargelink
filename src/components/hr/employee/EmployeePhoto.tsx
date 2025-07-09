import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ChevronDownIcon, TrashIcon } from "@heroicons/react/20/solid";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { IoIosArrowDown } from "react-icons/io";

interface EmployeePhotoProps {
  employeeId: string;
}

export default function EmployeePhoto({ employeeId }: EmployeePhotoProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const hiddenFileInput = useRef<HTMLInputElement>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchEmployeePhoto();
  }, [employeeId, refreshKey]);

  const fetchEmployeePhoto = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/hr/employee/${employeeId}/photo`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setImageUrl(url);
    } catch (error) {
      console.error("Error fetching employee photo:", error);
      setImageUrl(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      handleUpload(file);
    }
  };

  const handleUpload = async (file: File) => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`/api/hr/employee/${employeeId}/photo`, {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setImageUrl(`${data.imageUrl}?t=${new Date().getTime()}`);
        setRefreshKey((oldKey) => oldKey + 1);
      } else {
        console.error("Error uploading photo");
      }
    } catch (error) {
      console.error("Error uploading photo:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadClick = () => {
    hiddenFileInput.current?.click();
  };

  const handleDownload = () => {
    if (imageUrl) {
      const link = document.createElement("a");
      link.href = imageUrl.split("?")[0]; // Remove cache-busting query parameter
      link.download = `employee_${employeeId}_photo.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this photo?")) {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/hr/employee/${employeeId}/photo`, {
          method: "DELETE",
        });

        if (response.ok) {
          setImageUrl(null);
          setRefreshKey((oldKey) => oldKey + 1);
        } else {
          console.error("Error deleting photo");
        }
      } catch (error) {
        console.error("Error deleting photo:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="flex flex-col items-center mb-6 mt-5">
      <div className="w-48 h-48 rounded-full overflow-hidden flex justify-center items-center bg-gray-200 relative shadow-[0_0_10px_rgba(0,0,0,0.2)]">
        {isLoading ? (
          <div className="loader"></div>
        ) : imageUrl ? (
          <Image
            src={imageUrl}
            alt="Employee photo"
            layout="fill"
            objectFit="cover"
            className="rounded-3xl"
            unoptimized={true}
          />
        ) : (
          <div className="text-center text-gray-500">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="mt-1 select-none">No Photo</p>
          </div>
        )}
      </div>
      <div className="mt-5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              Options <IoIosArrowDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              <button
                className="w-full px-4 py-2 text-sm text-gray-900"
                onClick={handleUploadClick}
              >
                Upload Photo
              </button>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <button
                className={`w-full px-4 py-2 text-sm ${imageUrl ? "text-gray-900" : "text-gray-300"}`}
                onClick={handleDownload}
                disabled={!imageUrl}
              >
                Download Photo
              </button>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <button
                className="w-full px-4 py-2 text-sm text-red-600"
                onClick={handleDelete}
                disabled={!imageUrl}
              >
                Delete Photo
              </button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <input
        type="file"
        onChange={handleImageChange}
        ref={hiddenFileInput}
        className="hidden"
        accept="image/*"
      />
    </div>
  );
}

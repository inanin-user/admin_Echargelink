import Image from "next/image";
import React, { useRef, useState } from "react";
import { HiOutlineTrash } from "react-icons/hi";
import { IoAddOutline } from "react-icons/io5";

const ImageComponent = ({
  image,
  setImage,
  name,
}: {
  image: {
    Url: string;
    fileName: string;
  } | null;
  setImage: React.Dispatch<
    React.SetStateAction<{
      Url: string;
      fileName: string;
    } | null>
  >;
  name: string;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];

      try {
        setIsLoading(true);
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(
          `/api/settings/${name}`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (response.ok) {
          const data = await response.json();
          setImage({ Url: data.imageUrl, fileName: data.fileName });
        } else {
          throw new Error(`Error uploading image`);
        }
      } catch (err) {
        console.error("Error:", err);
        alert("Error uploading image. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleDeleteImage = async () => {
    if (image && confirm("Are you sure you want to delete this image?")) {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/settings/${name}?fileName=${encodeURIComponent(
            image.fileName
          )}`,
          {
            method: "DELETE",
          }
        );

        if (response.ok) {
          setImage(null);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        } else {
          console.error("Error deleting image");
        }
      } catch (error) {
        console.error("Error deleting image:", error);
      }
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="p-2 flex justify-center">
        {image ? (
          <div className="w-[305px] h-[305px] relative border-gray-400 py-2 rounded-sm border border-dashed">
            <Image
              src={image.Url}
              alt="page image"
              width="300"
              height="300"
              className="rounded-lg object-cover w-[300px] h-[300px] mt-[-6px] ml-[1px]"
            />
            <button
              onClick={handleDeleteImage}
              className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full"
            >
              <HiOutlineTrash className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div
            className="w-[300px] h-[300px] border-gray-400 py-4 rounded-sm border border-dashed flex items-center justify-center cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            {isLoading ? (
              <div className="loader"></div>
            ) : (
              <IoAddOutline className="text-gray-400 text-4xl" />
            )}
          </div>
        )}
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageUpload}
        className="hidden"
        accept="image/*"
      />
    </>
  );
};

export default ImageComponent;
"use client";

import React, { useState, useRef } from "react";
import { IoAddOutline } from "react-icons/io5";
import Image from "next/image";
import { HiOutlineTrash } from "react-icons/hi";

interface ImagesProps {
  productId?: string;
  onImageUpload: (imageUrl: string, tempFileName: string) => void;
  onImageDelete: (fileName: string) => void;
  initialImages?: Array<{ url: string; fileName: string }>;
}

const Images: React.FC<ImagesProps> = ({
  productId,
  onImageUpload,
  onImageDelete,
  initialImages = [],
}) => {
  const [images, setImages] = useState<
    Array<{ url: string; fileName: string; isNew?: boolean }>
  >(initialImages.map((img) => ({ ...img, isNew: false })));
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [inputKey, setInputKey] = useState(Date.now());

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files && event.target.files.length > 0) {
      setIsLoading(true);
      const newImages = Array.from(event.target.files);

      for (const file of newImages) {
        if (images.length >= 4) break; // Limit to 4 images

        const formData = new FormData();
        formData.append("file", file);

        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/products/images`,
            {
              method: "POST",
              body: formData,
            }
          );

          if (response.ok) {
            const data = await response.json();
            setImages((prev) => [
              ...prev,
              { url: data.imageUrl, fileName: data.tempFileName, isNew: true },
            ]);
            onImageUpload(data.imageUrl, data.tempFileName);
          } else {
            console.error("Error uploading image");
          }
        } catch (error) {
          console.error("Error uploading image:", error);
        }
      }
      setIsLoading(false);
      // Reset the file input
      setInputKey(Date.now());
    }
  };

  const handleDeleteImage = async (index: number) => {
    if (confirm("Are you sure you want to delete this image?")) {
      setIsLoading(true);
      const imageToDelete = images[index];

      try {
        let url = `/api/products/images/${encodeURIComponent(imageToDelete.fileName)}`;
        if (productId) {
          url += `?productId=${encodeURIComponent(productId)}`;
        }

        const response = await fetch(url, {
          method: "DELETE",
        });

        if (response.ok) {
          setImages((prev) => prev.filter((_, i) => i !== index));
          onImageDelete(imageToDelete.fileName);
          setInputKey(Date.now());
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
    <div className="mt-10 bg-white rounded-lg py-8">
      <h2 className="text-xl font-semibold px-8 pb-5">Images</h2>
      <hr />
      <div className="p-8 grid grid-cols-4 gap-4">
        {images.map((image, index) => (
          <div
            key={index}
            className={`relative ${
              index === 0 ? "col-span-2 row-span-2" : ""
            } aspect-square`}
          >
            <Image
              src={image.isNew ? image.url : `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${image.fileName}`}
              alt={`Product image ${index + 1}`}
              layout="fill"
              objectFit="cover"
              className="rounded-lg"
            />
            <button
              onClick={() => handleDeleteImage(index)}
              className={`absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full
                ${index === 0 ? "p-2" : "p-1"}`}
            >
              <HiOutlineTrash
                className={`${index === 0 ? "h-5 w-5" : "h-3 w-3"}`}
              />
            </button>
          </div>
        ))}

        {images.length < 4 && (
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border border-pink-400 border-dashed flex items-center justify-center cursor-pointer
              ${
                images.length === 0 ? "col-span-2 row-span-2" : ""
              } aspect-square`}
          >
            {isLoading ? (
              <div className="loader"></div>
            ) : (
              <IoAddOutline
                className={`text-pink-400 ${
                  images.length === 0 ? "text-7xl" : "text-4xl"
                }`}
              />
            )}
          </div>
        )}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageUpload}
          className="hidden"
          accept="image/*"
          multiple
          key={inputKey} // Add this line
        />
      </div>
    </div>
  );
};

export default Images;

"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import React, { useEffect, useState, useRef } from "react";
import { IoAddOutline } from "react-icons/io5";
import { HiOutlineTrash } from "react-icons/hi";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import { Toast } from "@/components/ui/toast";
import { Product } from "../../../../types/category";
import BreadCrumbComponent from "@/components/BreadCrumbComponent";
import AddItemSearchBar from "@/components/AddItemSearchBar";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

const EditCategory = ({ categoryId }: { categoryId: string }) => {
  const router = useRouter();
  // const [category, setCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [categoryImage, setCategoryImage] = useState<{
    url: string;
    fileName: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [search, setSearch] = useState("");

  const fetchCategory = async () => {
    try {
      const response = await fetch(`/api/category/${categoryId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch category");
      }
      const result = await response.json();

      // setCategory(result.category);
      setCategoryName(result.category.categoryName);
      setSelectedProductIds(result.category.products);
      if (result.category.categoryImage) {
        if (result.category.categoryImage.startsWith("/")) {
          // This is the default image, so we'll treat it as if there's no image
          setCategoryImage(null);
        } else {
          setCategoryImage({
            url: `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/categories/${result.category.categoryImage}`,
            fileName: result.category.categoryImage,
          });
        }
      } else {
        setCategoryImage(null);
      }
    } catch (error) {
      console.error("Error fetching category:", error);
    }
  };

  useEffect(() => {
    fetchCategory();
    fetchProducts();
  }, [categoryId]);

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/category/allProducts");
      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }
      const result = await response.json();
      setAllProducts(result.products);
      console.log(result.products);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    if (allProducts.length > 0 && selectedProductIds.length > 0) {
      const selectedProductDetails = allProducts.filter((product) =>
        selectedProductIds.includes(product._id)
      );
      setSelectedProducts(selectedProductDetails);
    }
  }, [allProducts, selectedProductIds]);

  const handleProductSelection = (productId: string) => {
    setSelectedProductIds((prevIds) => {
      if (prevIds.includes(productId)) {
        return prevIds.filter((id) => id !== productId);
      } else {
        return [...prevIds, productId];
      }
    });
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files && event.target.files.length > 0) {
      setIsLoading(true);
      const file = event.target.files[0];

      const formData = new FormData();
      formData.append("file", file);
      formData.append("categoryId", categoryId); // Add categoryId to the form data

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/category/image`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (response.ok) {
          const data = await response.json();
          setCategoryImage({ url: data.imageUrl, fileName: data.fileName }); // Use fileName instead of tempFileName
        } else {
          console.error("Error uploading image");
        }
      } catch (error) {
        console.error("Error uploading image:", error);
      }
      setIsLoading(false);
    }
  };

  const handleDeleteImage = async () => {
    if (
      categoryImage &&
      confirm("Are you sure you want to delete this image?")
    ) {
      setIsLoading(true);

      await fetch(
        `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/category/image?fileName=${encodeURIComponent(
          categoryImage.fileName
        )}`,
        {
          method: "DELETE",
        }
      );

      setCategoryImage(null);

      setIsLoading(false);
    }
  };

  const handleUpdateCategory = async () => {
    try {
      const response = await fetch(`/api/category/${categoryId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryName,
          products: selectedProductIds,
          categoryImage: categoryImage ? categoryImage.fileName : "/", // Use categoryImage instead of tempImageFileName
        }),
      });
      if (response.ok) {
        router.push("/category");
        Toast({
          title: `"${categoryName}" category was updated`,
        });
      } else {
        throw new Error("Failed to update category");
      }
    } catch (error) {
      console.error("Error updating category:", error);
    }
  };

  const handleAddProducts = () => {
    console.log("Selected product IDs:", selectedProductIds);
    setSelectedProducts(
      allProducts.filter((product) => selectedProductIds.includes(product._id))
    );
    setIsDialogOpen(false);
  };

  const filteredProducts = allProducts.filter((product) =>
    product.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <BreadCrumbComponent
        rootLink={"/category"}
        rootTitle="Category"
        pageTitle="Edit Category"
      />
      <div className="flex justify-end gap-12">
        <Input
          className="text-[24px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold border-none bg-gray-100"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
        />
        <div className="flex gap-2">
          <Button
            className="rounded-3xl"
            variant={"outline"}
            onClick={() => router.push("/category")}
          >
            Cancel
          </Button>
          <Button className="rounded-3xl" onClick={handleUpdateCategory}>
            Update
          </Button>
        </div>
      </div>
      <div className="bg-white mt-8 rounded-md py-8">
        <h2 className="text-xl font-semibold px-8 pb-5">Category info</h2>
        <hr />
        <div className="px-8 flex justify-between gap-5">
          <div className="w-1/2">
            <h3 className="mt-8 mb-4">Category image</h3>
            {categoryImage ? (
              <div className="relative aspect-square">
                <Image
                  src={categoryImage.url}
                  alt="Category image"
                  layout="fill"
                  objectFit="cover"
                  className="rounded-lg"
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
                onClick={() => fileInputRef.current?.click()}
                className="bg-pink-100 p-2 rounded-sm cursor-pointer"
              >
                <div className="border-pink-400 py-4 rounded-sm border border-dashed flex items-center justify-center">
                  {isLoading ? (
                    <p>Uploading...</p>
                  ) : (
                    <IoAddOutline className="text-pink-400 text-4xl" />
                  )}
                </div>
              </div>
            )}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              className="hidden"
              accept="image/*"
            />
          </div>
          <div className="w-1/2">
            <h3 className="mt-10 mb-4">Category name</h3>
            <Input
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
            />
          </div>
        </div>
      </div>
      <div className="bg-white mt-8 rounded-md pt-8 pb-72">
        <div className="flex justify-between items-center px-8 pb-5">
          <h2 className="text-xl font-semibold">
            Products in category{" "}
            <span className="text-gray-500 ml-2">
              {selectedProducts.length}
            </span>
          </h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex gap-2 rounded-3xl">
                <IoAddOutline className="text-lg" />
                Add Products
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add products to this category</DialogTitle>
              </DialogHeader>
              <div>
                <AddItemSearchBar search={search} setSearch={setSearch} />
                <div className="mt-5 max-h-[70vh] overflow-y-auto">
                  {filteredProducts.map((product) => (
                    <div
                      key={product._id}
                      className="flex justify-between cursor-pointer"
                      onClick={() => handleProductSelection(product._id)}
                    >
                      <div className="flex items-center gap-5">
                        <Image
                          src={
                            product.images.length > 0
                              ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${product.images[0]}`
                              : "/product.png"
                          }
                          alt={product.title}
                          width={60}
                          height={60}
                          className="rounded-full"
                        />
                        <h4>{product.title}</h4>
                      </div>
                      <div className="flex items-center">
                        <Checkbox
                          className="h-6 w-6"
                          checked={selectedProductIds.includes(product._id)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between">
                <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddProducts}>Add</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        <hr />
        {selectedProducts.length === 0 ? (
          <div className="text-center mt-8">
            <h2 className="text-lg">Start adding products to your category</h2>
            <h3 className="text-sm text-gray-500">
              Create a new category to display on your site.
            </h3>
          </div>
        ) : (
          <div className="px-8 mt-4">
            {selectedProducts.map((product) => (
              <div key={product._id} className="flex items-center gap-4 mb-2">
                <Image
                  src={
                    product.images && product.images.length > 0
                      ? `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/${product.images[0]}`
                      : "/product.png"
                  }
                  alt={product.title}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
                <span>{product.title}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EditCategory;

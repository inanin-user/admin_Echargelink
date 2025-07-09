"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { IoMdAdd } from "react-icons/io";
import { useRouter } from "next/navigation";
import CategoryGrid from "./CategoryGrid";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

const CategoryComponent = () => {
  const router = useRouter();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/category");
      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }
      const result = await response.json();
      setCategories(result.categories);
      console.log(result.categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };
  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <div className="flex justify-between">
        <h1 className="text-[32px] leading-[30px] lg:text-[30px] lg:leading-[38px] font-semibold">
          Categories <span className="text-gray-500">{categories.length}</span>
        </h1>
        <Button
          className="flex gap-2 rounded-3xl"
          onClick={() => router.push("/category/add")}
        >
          <IoMdAdd className="text-lg" />
          New Category
        </Button>
      </div>
      <p className="mt-3">
        Group related products into categories and add them to your site.
      </p>
      <CategoryGrid categories={categories} fetchCategories={fetchCategories}/>
    </div>
  );
};

export default CategoryComponent;

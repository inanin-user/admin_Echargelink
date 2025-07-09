import Image from "next/image";
import { useRouter } from "next/navigation";
import { Category } from "../../../types/category";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { BsThreeDots, BsTrash3 } from "react-icons/bs";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

interface CategoryBoxProps {
  category: Category;
  onDelete: (id: string) => void;
}

const CategoryBox = ({ category, onDelete }: CategoryBoxProps) => {
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const { categoryImage, categoryName, _id, products } = category;

  // const defaultImage = categoryImage[0] === "/";
  const defaultImage = !categoryImage;

  const handleDelete = () => {
    onDelete(_id);
    setIsAlertOpen(false);
    setIsDropdownOpen(false);
  };

  return (
    <div className="relative rounded-lg overflow-hidden shadow-md aspect-square">
      <div
        className="w-full h-full cursor-pointer"
        onClick={() => router.push(`/category/edit/${_id}`)}
      >
        <Image
          src={
            defaultImage
              ? // ? categoryImage
                `${process.env.NEXT_PUBLIC_CATEGORY_DEFAULT_IMAGE}`
              : `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/uploads/categories/${categoryImage}`
          }
          alt={categoryName}
          layout="fill"
          objectFit="cover"
          className="w-[500px] h-[500px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="text-lg font-semibold text-white">{categoryName}</h3>
          <p className="text-sm text-white/80">
            {products.length || 0} products
          </p>
        </div>
      </div>

      <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <DropdownMenuTrigger
          className={`absolute top-2 right-2 bg-gray-500/80 text-white rounded-full p-2 hover:opacity-80 opacity-0 ${
            isDropdownOpen && "opacity-80"
          }`}
        >
          <BsThreeDots />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            className="flex gap-2 text-red-500 focus:text-red-500 cursor-pointer"
            onClick={() => setIsAlertOpen(true)}
          >
            <BsTrash3 className="text-lg" />
            Delete Category
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this category? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsAlertOpen(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className={cn(buttonVariants({ variant: "destructive" }), "")}
              onClick={handleDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CategoryBox;

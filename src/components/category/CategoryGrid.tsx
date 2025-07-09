import { Category } from "../../../types/category";
import CategoryBox from "./CategoryBox";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

const CategoryGrid = ({
  categories,
  fetchCategories,
}: {
  categories: Category[];
  fetchCategories: () => Promise<void>;
}) => {
  const handleDeleteCategory = async (id: string) => {
    try {
      // Make a DELETE request to your API endpoint
      const response = await fetch(`/api/category/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete category");
      }

      console.log(`Category with id: ${id} deleted successfully`);

      // Refresh the categories list
      fetchCategories();
    } catch (error) {
      console.error("Error deleting category:", error);
      // Handle the error (e.g., show an error message to the user)
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
      {categories.map((category) => (
        <CategoryBox
          key={category._id}
          category={category}
          onDelete={handleDeleteCategory}
        />
      ))}
    </div>
  );
};

export default CategoryGrid;

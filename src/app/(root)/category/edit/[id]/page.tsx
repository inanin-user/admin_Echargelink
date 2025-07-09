import EditCategory from "@/components/category/editCategory/EditCategory";

export default function EditCategoryPage({ params }: { params: { id: string } }) {
  return <EditCategory categoryId={params.id} />;
}
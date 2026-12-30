import { CategoryForm } from "@/components/shared/category-form";
import { PageHeader } from "@/components/shared/page-header";

export default function NewCategoryPage() {
  return (
    <>
      <PageHeader title="New category" description="Add a waste type customers can request." />
      <CategoryForm />
    </>
  );
}

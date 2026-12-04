import { ProductForm } from "../ProductForm";

export default function NewProductPage() {
  return (
    <div>
      <h1 className="va-title">New product</h1>
      <p className="va-sub">Add a style to the catalog</p>
      <ProductForm />
    </div>
  );
}

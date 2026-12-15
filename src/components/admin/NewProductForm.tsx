"use client";

import { EMPTY_PRODUCT, ProductForm } from "./ProductForm";

export const NewProductForm = ({ categories }: { categories: { id: string; name: string }[] }) => <ProductForm initial={EMPTY_PRODUCT} categories={categories} />;

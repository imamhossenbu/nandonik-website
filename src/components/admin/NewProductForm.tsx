"use client";

import type { OptionSet } from "@/lib/admin/options";
import type { ProductForm as Values } from "@/lib/validation/product";
import { EMPTY_PRODUCT, ProductForm } from "./ProductForm";

/** `from` is a copy of another product to start with. */
export const NewProductForm = ({ categories, sets, from }: { categories: { id: string; name: string }[]; sets: OptionSet[]; from: Values | null }) => <ProductForm initial={from ?? EMPTY_PRODUCT} categories={categories} sets={sets} />;

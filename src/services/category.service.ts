
import { prisma } from "../config/prisma";

type CategoryInput = {
  name: string;
};

function createSlug(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Get all categories
export async function getAllCategories() {
  return prisma.category.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
}

// Get category by ID
export async function getCategoryById(id: string) {
  return prisma.category.findUnique({
    where: { id },
    include: {
      products: true,
    },
  });
}

// Create category
export async function createCategory(data: CategoryInput) {
  const name = data.name.trim();

  return prisma.category.create({
    data: {
      name,
      slug: createSlug(name),
    },
  });
}

// Update category
export async function updateCategory(
  id: string,
  data: CategoryInput
) {
  const name = data.name.trim();

  return prisma.category.update({
    where: { id },
    data: {
      name,
      slug: createSlug(name),
    },
  });
}

// Delete category
export async function deleteCategory(id: string) {
  return prisma.category.delete({
    where: { id },
  });
}


import type { Request, Response } from "express";

import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/category.service.js";

// Database error handler
function handleDatabaseError(error: unknown, res: Response) {
  const code = (error as { code?: string })?.code;

  if (code === "P2002") {
    return res.status(409).json({
      message: "Category name or slug already exists",
    });
  }

  if (code === "P2025") {
    return res.status(404).json({
      message: "Category not found",
    });
  }

  console.error(error);

  return res.status(500).json({
    message: "Something went wrong",
  });
}

// GET /api/categories
export async function getCategories(
  _req: Request,
  res: Response
) {
  try {
    const categories = await getAllCategories();

    return res.json({ categories });
  } catch (error) {
    return handleDatabaseError(error, res);
  }
}

// GET /api/categories/:id
export async function getCategory(
  req: Request,
  res: Response
) {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const category = await getCategoryById(id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    return res.json({ category });
  } catch (error) {
    return handleDatabaseError(error, res);
  }
}

// POST /api/categories
export async function addCategory(
  req: Request,
  res: Response
) {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Please provide a valid category name",
      });
    }

    const category = await createCategory({ name });

    return res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    return handleDatabaseError(error, res);
  }
}

// PUT /api/categories/:id
export async function editCategory(
  req: Request,
  res: Response
) {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Please provide a valid category name",
      });
    }

    const category = await updateCategory(id, { name });

    return res.json({
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    return handleDatabaseError(error, res);
  }
}

// DELETE /api/categories/:id
export async function removeCategory(
  req: Request,
  res: Response
) {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    await deleteCategory(id);

    return res.json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    return handleDatabaseError(error, res);
  }
}

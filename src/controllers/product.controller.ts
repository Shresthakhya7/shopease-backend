
import type { Request, Response } from "express";

import {
    getActiveProducts,
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductsByCategory,
} from "../services/product.service.js";

function isValidProduct(data: any, partial = false) {
    if (!partial || data.name !== undefined) {
        if (
            typeof data.name !== "string" ||
            !data.name.trim()
        ) return false;
    }

    if (!partial || data.price !== undefined) {
        if (
            typeof data.price !== "number" ||
            !Number.isFinite(data.price) ||
            data.price <= 0
        ) return false;
    }

    if (!partial || data.stock !== undefined) {
        if (
            !Number.isInteger(data.stock) ||
            data.stock < 0
        ) return false;
    }

    if (
        data.description !== undefined &&
        data.description !== null &&
        typeof data.description !== "string"
    ) return false;

    if (
        data.image !== undefined &&
        data.image !== null &&
        typeof data.image !== "string"
    ) return false;

    if (
        data.categoryId !== undefined &&
        data.categoryId !== null &&
        typeof data.categoryId !== "string"
    ) return false;

    if (
        data.isActive !== undefined &&
        typeof data.isActive !== "boolean"
    ) return false;

    return true;
}

function handleDatabaseError(error: unknown, res: Response) {
    const code = (error as { code?: string })?.code;

    if (code === "P2002") {
        return res.status(409).json({
            message: "A product with this value already exists",
        });
    }

    if (code === "P2025") {
        return res.status(404).json({
            message: "Product not found",
        });
    }

    if (code === "P2003") {
        return res.status(400).json({
            message: "Invalid category ID",
        });
    }

    console.error(error);

    return res.status(500).json({
        message: "Something went wrong",
    });
}

// GET /api/products
export async function getProducts(req: Request, res: Response) {
    try {
        const categoryId = req.query.categoryId;

        if (categoryId !== undefined) {
            if (
                typeof categoryId !== "string" ||
                categoryId.trim() === ""
            ) {
                return res.status(400).json({
                    message: "Invalid category ID",
                });
            }

            const products = await getProductsByCategory(categoryId);

            return res.status(200).json({
                products,
            });
        }

        const products = await getActiveProducts();

        return res.status(200).json({
            products,
        });
    } catch (error) {
        console.error("Get products error:", error);

        return res.status(500).json({
            message: "Failed to fetch products",
        });
    }
}
// GET /api/products/admin/all
export async function getAdminProducts(
    _req: Request,
    res: Response
) {
    try {
        const products = await getAllProducts();

        return res.json({ products });
    } catch (error) {
        return handleDatabaseError(error, res);
    }
}

// GET /api/products/:id
export async function getProduct(
    req: Request,
    res: Response
) {
    try {
        const id = req.params.id;

        if (typeof id !== "string") {
            return res.status(400).json({
                message: "Invalid product ID",
            });
        }

        const product = await getProductById(id);
        if (!product || !product.isActive) {
            return res.status(404).json({
                message: "Product not found",
            });
        }

        return res.json({ product });
    } catch (error) {
        return handleDatabaseError(error, res);
    }
}

// POST /api/products
export async function addProduct(
    req: Request,
    res: Response
) {
    try {
        if (!isValidProduct(req.body)) {
            return res.status(400).json({
                message: "Please provide a valid name, price and stock",
            });
        }

        const product = await createProduct(req.body);

        return res.status(201).json({
            message: "Product created successfully",
            product,
        });
    } catch (error) {
        return handleDatabaseError(error, res);
    }
}

// PUT /api/products/:id
export async function editProduct(
    req: Request,
    res: Response
) {
    try {
        if (!isValidProduct(req.body, true)) {
            return res.status(400).json({
                message: "Invalid product details",
            });
        }

        if (Object.keys(req.body).length === 0) {
            return res.status(400).json({
                message: "Provide at least one field to update",
            });
        }

        const id = req.params.id;

        if (typeof id !== "string") {
            return res.status(400).json({
                message: "Invalid product ID",
            });
        }

        const product = await updateProduct(id, req.body);

        return res.json({
            message: "Product updated successfully",
            product,
        });
    } catch (error) {
        return handleDatabaseError(error, res);
    }
}

// DELETE /api/products/:id
export async function removeProduct(
    req: Request,
    res: Response
) {
    try {
        const id = req.params.id;

        if (typeof id !== "string") {
            return res.status(400).json({
                message: "Invalid product ID",
            });
        }

        await deleteProduct(id);

        return res.json({
            message: "Product deleted successfully",
        });
    } catch (error) {
        return handleDatabaseError(error, res);
    }
}

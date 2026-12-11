
import { prisma } from "../config/prisma";

type ProductInput = {
    name: string;
    description?: string | null;
    price: number;
    stock: number;
    image?: string | null;
    categoryId?: string | null;
};

export async function getActiveProducts() {
    return prisma.product.findMany({
        where: { isActive: true },
        include: {
            category: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}

export async function getAllProducts() {
    return prisma.product.findMany({
        include: {
            category: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}

export async function getProductById(id: string) {
    return prisma.product.findUnique({
        where: { id },
        include: {
            category: true,
        },
    });
}

export async function createProduct(data: ProductInput) {
    return prisma.product.create({
        data: {
            name: data.name.trim(),
            description: data.description ?? null,
            price: data.price,
            stock: data.stock,
            image: data.image ?? null,
            categoryId: data.categoryId || null,
        },
        include: {
            category: true,
        },
    });
}

export async function updateProduct(
    id: string,
    data: Partial<ProductInput> & { isActive?: boolean }
) {
    const updateData: {
        name?: string;
        description?: string | null;
        price?: number;
        stock?: number;
        image?: string | null;
        categoryId?: string | null;
        isActive?: boolean;
    } = {};

    if (data.name !== undefined) {
        updateData.name = data.name.trim();
    }

    if (data.description !== undefined) {
        updateData.description = data.description;
    }

    if (data.price !== undefined) {
        updateData.price = data.price;
    }

    if (data.stock !== undefined) {
        updateData.stock = data.stock;
    }

    if (data.image !== undefined) {
        updateData.image = data.image;
    }

    if (data.categoryId !== undefined) {
        updateData.categoryId = data.categoryId || null;
    }

    if (data.isActive !== undefined) {
        updateData.isActive = data.isActive;
    }

    return prisma.product.update({
        where: { id },
        data: updateData,
        include: {
            category: true,
        },
    });
}

export async function deleteProduct(id: string) {
    return prisma.product.delete({
        where: { id },
    });
}

export async function getProductsByCategory(categoryId: string) {
    return prisma.product.findMany({
      where: {
        isActive: true,
        categoryId: categoryId,
      },
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }
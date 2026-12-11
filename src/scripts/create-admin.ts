
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma";

async function createAdmin() {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error(
                "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env"
            );
        }

        if (password.length < 12 || password.length > 72) {
            throw new Error(
                "Admin password must be between 12 and 72 characters"
            );
        }

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new Error(
                "This email already exists. Use a different email for the initial admin account."
            );
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const admin = await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
                role: "ADMIN",
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });

        console.log("Admin account created successfully!");
        console.log(admin);
    } catch (error) {
        console.error("Admin creation failed:", error);
        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
}

createAdmin();

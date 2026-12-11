
import { Router } from "express";

import { getCustomers } from "../controllers/user.controller.js";

import {
    authenticate,
    requireAdmin,
} from "../middleware/auth.middleware.js";

const router = Router();

router.get(
    "/admin/all",
    authenticate,
    requireAdmin,
    getCustomers
);

export default router;

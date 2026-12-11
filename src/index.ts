
import express, { request } from "express"
import cors from "cors";
import dotenv from "dotenv";
import CryptoJS from "crypto-js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import userRoutes from "./routes/user.routes.js";

dotenv.config();
const app = express()
const port = 5000

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/users", userRoutes);

const PRODUCT_CODE = "EPAYTEST";

// app.post('/signature', (req, res) => {
//   try {
//     const { total_amount, transaction_uuid, product_code } = req.body;
//     if (
//       !total_amount ||
//       !transaction_uuid ||
//       product_code !== PRODUCT_CODE ||
//       !process.env.ESEWA_SECRET
//     ) {
//       return res.status(400).json({
//         message: "Invalid payment details",
//       });
//     }

//     const hashString = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`
//     const sign = CryptoJS.HmacSHA256(hashString, process.env.ESEWA_SECRET);
//     const signature = CryptoJS.enc.Base64.stringify(sign);

//     return res.json({ signature });
//   }
//   catch (error) {
//     console.error(error);
//     return res.status(500).json({ messae: "Internal Server Error" })
//   }
// })

// app.post('/verify', async (req, res) => {
//   try {
//     const { total_amount, transaction_uuid, product_code } = req.body;

//     if (
//       !total_amount ||
//       !transaction_uuid ||
//       product_code !== PRODUCT_CODE
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid verification details",
//       });
//     }

//     const params = new URLSearchParams({
//       product_code: PRODUCT_CODE,
//       total_amount: String(total_amount),
//       transaction_uuid: String(transaction_uuid),
//     });


//     const response = await fetch(`https://rc.esewa.com.np/api/epay/transaction/status/?${params}`)

//     if (!response.ok) {
//       throw new Error("eSewa verification request failed");
//     }

//     const result = await response.json();
//     const verified =
//       result.status === "COMPLETE" &&
//       String(result.transaction_uuid) === String(transaction_uuid) &&
//       String(result.product_code) === PRODUCT_CODE &&
//       Number(result.total_amount) === Number(total_amount);

//     return res.json({
//       success: verified,
//       result,
//     });

//   }
//   catch (error) {
//     console.error(error);
//     return res.status(500).json({ message: "Payment verification failed" })
//   }
// })

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
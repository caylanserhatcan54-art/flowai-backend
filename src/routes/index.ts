import { Router } from "express";
import authRouter from "./routes/auth";
import { shopRouter } from "./shops";
import { productsRouter } from "./products";

export const router = Router();

router.use("/auth", authRouter);
router.use("/shops", shopRouter);
router.use("/products", productsRouter);

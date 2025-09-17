import express from "express";
import multer from "multer";
import { convertFileToPDF } from "../controllers/fileController.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post("/convert", upload.single("file"), convertFileToPDF);

export default router;

// backend/server.js
const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const { PDFDocument } = require("pdf-lib");
const officeToPdf = require("office-to-pdf");

const app = express();
const PORT = 5000;

// Enable CORS so frontend (React) can call backend
app.use(cors());

// Multer config for uploads
const upload = multer({ dest: "uploads/" });

// ✅ Convert files to PDF
app.post("/convert", upload.array("files"), async (req, res) => {
  try {
    const mergedPdf = await PDFDocument.create();

    for (const file of req.files) {
      const ext = path.extname(file.originalname).toLowerCase();
      const fileBuffer = fs.readFileSync(file.path);

      let pdfBuffer;

      if (ext === ".txt") {
        // Convert TXT → PDF
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([600, 800]);
        page.drawText(fileBuffer.toString(), { x: 50, y: 750, size: 12 });
        pdfBuffer = await pdfDoc.save();
      } else if ([".jpg", ".jpeg", ".png"].includes(ext)) {
        // Convert Images → PDF
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([600, 800]);
        let img;
        if (ext === ".png") {
          img = await pdfDoc.embedPng(fileBuffer);
        } else {
          img = await pdfDoc.embedJpg(fileBuffer);
        }
        const { width, height } = img.scale(0.5);
        page.drawImage(img, { x: 50, y: 200, width, height });
        pdfBuffer = await pdfDoc.save();
      } else if ([".docx", ".pptx", ".xlsx"].includes(ext)) {
        // Convert Office docs → PDF
        pdfBuffer = await officeToPdf(fileBuffer);
      } else {
        throw new Error(`Unsupported file type: ${ext}`);
      }

      // Merge into final PDF
      const tempDoc = await PDFDocument.load(pdfBuffer);
      const copiedPages = await mergedPdf.copyPages(tempDoc, tempDoc.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    const finalPdf = await mergedPdf.save();
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=converted.pdf");
    res.send(Buffer.from(finalPdf));

    // Cleanup uploads
    req.files.forEach((file) => fs.unlinkSync(file.path));
  } catch (err) {
    console.error("❌ Conversion error:", err);
    res.status(500).send("Error converting file!");
  }
});

// Start server
app.listen(PORT, () => console.log(`✅ Backend running at http://localhost:${PORT}`));

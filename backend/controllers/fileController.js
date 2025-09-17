import fs from "fs";
import PDFDocument from "pdfkit";

export const convertFileToPDF = async (req, res) => {
  try {
    const filePath = req.file.path;
    const pdfPath = `uploads/${Date.now()}-converted.pdf`;

    const doc = new PDFDocument();
    const stream = fs.createWriteStream(pdfPath);
    doc.pipe(stream);

    // Handle text files
    if (req.file.mimetype === "text/plain") {
      const text = fs.readFileSync(filePath, "utf-8");
      doc.text(text);
    }

    // Handle image files
    else if (req.file.mimetype.startsWith("image/")) {
      doc.image(filePath, { fit: [500, 500] });
    }

    else {
      return res.status(400).json({ message: "Unsupported file type!" });
    }

    doc.end();

    stream.on("finish", () => {
      res.download(pdfPath, "converted.pdf", (err) => {
        if (err) console.log(err);
        fs.unlinkSync(filePath); // cleanup original
      });
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

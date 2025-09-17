import { useState } from "react";
import { CloudArrowUpIcon, DocumentIcon } from "@heroicons/react/24/solid";
import axios from "axios";

export default function FileUploader() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (selectedFile.type.startsWith("image/")) {
        setPreview(URL.createObjectURL(selectedFile));
      } else {
        setPreview(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return alert("Please select a file!");

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("http://localhost:5000/api/pdf/convert", formData, {
        responseType: "blob", // download file
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "converted.pdf");
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      alert("Conversion failed!");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-10 p-6 bg-white rounded-2xl shadow-lg border">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Convert File to PDF</h2>

      {/* Upload box */}
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-6 cursor-pointer hover:bg-gray-50 transition">
        <CloudArrowUpIcon className="h-12 w-12 text-blue-500" />
        <span className="mt-2 text-gray-600">Drag & Drop or Click to Upload</span>
        <input
          type="file"
          accept=".txt,.docx,.jpg,.jpeg,.png"
          className="hidden"
          onChange={handleFileChange}
        />
      </label>

      {/* Preview */}
      {file && (
        <div className="mt-4 flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
          {preview ? (
            <img src={preview} alt="preview" className="h-16 w-16 object-cover rounded-lg border" />
          ) : (
            <DocumentIcon className="h-12 w-12 text-gray-500" />
          )}
          <div>
            <p className="text-sm font-medium">{file.name}</p>
            <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
          </div>
        </div>
      )}

      {/* Button */}
      <button
        onClick={handleUpload}
        disabled={loading || !file}
        className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-xl shadow-md transition"
      >
        {loading ? "Converting..." : "Convert to PDF"}
      </button>
    </div>
  );
}

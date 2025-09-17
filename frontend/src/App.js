import React, { useState } from "react";
import axios from "axios";
import {
  CloudArrowUpIcon,
  CheckCircleIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/solid";

function App() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [success, setSuccess] = useState(false);
  const [history, setHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  const handleFileChange = (e) => {
    setFiles([...e.target.files]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setFiles([...files, ...e.dataTransfer.files]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) return alert("Please upload at least one file!");

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    try {
      setLoading(true);
      setProgress(0);
      setSuccess(false);

      const response = await axios.post("http://localhost:5000/convert", formData, {
        responseType: "blob",
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percent);
        },
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const filename = `converted-${Date.now()}.pdf`;

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();

      setHistory([{ name: filename, url }, ...history]);
      setSuccess(true);
    } catch (err) {
      console.error(err);
      alert("Error converting file!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${darkMode ? "bg-gray-900 text-white" : "bg-gradient-to-r from-blue-50 to-purple-100"} min-h-screen flex items-center justify-center p-6`}>
      <div
        className={`shadow-2xl rounded-2xl p-10 w-full max-w-2xl transition ${
          darkMode ? "bg-gray-800" : "bg-white"
        }`}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            📄 File to PDF Converter
          </h1>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:scale-110 transition"
          >
            {darkMode ? (
              <SunIcon className="w-6 h-6 text-yellow-400" />
            ) : (
              <MoonIcon className="w-6 h-6 text-gray-700" />
            )}
          </button>
        </div>

        {/* Upload Area */}
        <form
          onSubmit={handleSubmit}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="space-y-6"
        >
          <label
            htmlFor="file"
            className="flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-xl cursor-pointer bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition"
          >
            <CloudArrowUpIcon className="w-12 h-12 text-blue-500 mb-2" />
            <span className="text-gray-600 dark:text-gray-300">
              {files.length > 0
                ? `${files.length} file(s) selected`
                : "Drag & Drop or Click to Upload"}
            </span>
            <input
              type="file"
              id="file"
              accept=".txt,.docx,.xlsx,.pptx,.jpg,.jpeg,.png,.svg"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-xl transition"
          >
            {loading ? "Converting..." : "Convert & Download PDF"}
          </button>
        </form>

        {/* Progress bar */}
        {loading && (
          <div className="w-full bg-gray-200 rounded-full h-3 mt-4">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="flex items-center justify-center mt-4 text-green-500">
            <CheckCircleIcon className="w-6 h-6 mr-2" />
            <span className="font-medium">File(s) converted successfully!</span>
          </div>
        )}

        {/* Supported Formats */}
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 text-center">
          Supported formats:{" "}
          <b>.txt, .docx, .xlsx, .pptx, .jpg, .jpeg, .png, .svg</b>
        </p>

        {/* Download History */}
        {history.length > 0 && (
          <div className="mt-6">
            <h2 className="font-semibold mb-2">📂 Recent Downloads</h2>
            <ul className="space-y-2">
              {history.map((item, index) => (
                <li key={index} className="flex justify-between items-center text-sm">
                  <span>{item.name}</span>
                  <a
                    href={item.url}
                    download={item.name}
                    className="text-blue-600 hover:underline"
                  >
                    Download
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

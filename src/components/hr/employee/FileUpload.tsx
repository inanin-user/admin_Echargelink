"use client";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { BsFillTrash3Fill } from "react-icons/bs";

interface FileUploadProps {
  employeeId: string;
}

interface Attachment {
  _id: string;
  fileName: string;
  createdAt: string;
}

export default function FileUpload({ employeeId }: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  console.log(attachments);

  useEffect(() => {
    fetchAttachments();
  }, [employeeId]);

  const fetchAttachments = async () => {
    try {
      const response = await fetch(`/api/hr/attachments/${employeeId}`);
      if (response.ok) {
        const data = await response.json();
        setAttachments(data);
      } else {
        const errorData = await response.json();
        console.error("Failed to fetch attachments:", errorData);
      }
    } catch (error) {
      console.error("Error fetching attachments:", error);
    }
  };

  const handleDelete = async (attachmentId: string, fileName: string) => {
    // Add confirmation alert
    const isConfirmed = window.confirm(
      `Are you sure you want to delete the file "${fileName}"?`
    );

    if (!isConfirmed) {
      return; // If user cancels, do nothing
    }

    console.log("Deleting attachment:", attachmentId);
    try {
      const response = await fetch("/api/hr/attachments/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: attachmentId }),
      });

      console.log("Response status:", response.status);
      const responseText = await response.text();
      console.log("Response text:", responseText);

      if (response.ok) {
        const data = JSON.parse(responseText);
        setAttachments(attachments.filter((att) => att._id !== attachmentId));
        setSuccessMessage(data.message || "File deleted successfully!");
        setTimeout(() => {
          setSuccessMessage(null);
        }, 5000);
      } else {
        setError(`Error deleting file: ${responseText}`);
      }
    } catch (error) {
      console.error("Error deleting attachment:", error);
      setError("An error occurred while deleting the file.");
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setFile(event.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    setError(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("employeeId", employeeId);

    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        const percentComplete = (event.loaded / event.total) * 100;
        setUploadProgress(percentComplete);
      }
    });

    xhr.addEventListener("load", async () => {
      if (xhr.status === 200) {
        const response = JSON.parse(xhr.responseText);
        await fetchAttachments(); // Refresh the attachments list
        setSuccessMessage("File uploaded successfully!");
        setTimeout(() => {
          setSuccessMessage(null);
        }, 5000);
        setFile(null);
      } else {
        const errorData = JSON.parse(xhr.responseText);
        setError(`Error uploading file: ${errorData.error}`);
        console.error("Upload error details:", errorData.details);
      }
      setIsUploading(false);
    });

    xhr.addEventListener("error", () => {
      setError("Error uploading file. Please try again.");
      setIsUploading(false);
    });

    xhr.open("POST", "/api/hr/upload");
    xhr.send(formData);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex flex-col items-center p-6 border-2 border-dashed border-gray-300 rounded-lg w-full mx-auto mt-16">
      <h2 className="text-xl mb-4">Attachments</h2>
      {attachments.length > 0 && (
        <div className="w-full mb-4">
          {attachments.map((attachment) => (
            <div
              key={attachment._id}
              className="flex justify-between items-center mb-2"
            >
              <a
                href={`/api/hr/download/${
                  attachment._id
                }${attachment.fileName.substring(
                  attachment.fileName.lastIndexOf(".")
                )}?filename=${encodeURIComponent(attachment.fileName)}`}
                download={attachment.fileName}
                className="flex justify-between items-center py-2 px-4 bg-gray-100 rounded font-semibold text-gray-700 hover:bg-gray-200 transition duration-300 flex-grow mr-2"
              >
                <span className="truncate mr-2">{attachment.fileName}</span>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {formatDate(attachment.createdAt)}
                </span>
              </a>
              <button
                onClick={() =>
                  handleDelete(attachment._id, attachment.fileName)
                }
                className="py-2 px-4 bg-red-500 rounded hover:bg-red-600 transition duration-300"
              >
                <BsFillTrash3Fill className="text-white" />
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-col w-full mb-4">
        <div className="flex justify-between w-full mb-2">
          <input
            type="file"
            onChange={handleFileChange}
            className="hidden"
            id="fileInput"
          />
          <label
            htmlFor="fileInput"
            className="py-2 px-4 bg-gray-100 rounded cursor-pointer hover:bg-gray-200 transition duration-300"
          >
            Choose File
          </label>
          <Button
            onClick={handleUpload}
            disabled={isUploading || !file}
            className={`py-2 px-4 rounded transition duration-300 ${
              isUploading || !file
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : ""
            }`}
          >
            {isUploading ? "Uploading..." : "Upload"}
          </Button>
        </div>
        {file && (
          <div className="text-sm text-gray-600 mt-2 truncate">
            Selected file: {file.name}
          </div>
        )}
      </div>
      {isUploading && (
        <div className="w-full mb-4">
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-pink-700 h-2.5 rounded-full transition-all duration-300 ease-in-out"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <div className="text-sm text-gray-600 mt-1 text-center">
            {uploadProgress.toFixed(0)}%
          </div>
        </div>
      )}
      {error && <p className="text-red-500 mt-2">{error}</p>}
      {successMessage && (
        <p className="text-green-500 mt-2">{successMessage}</p>
      )}
    </div>
  );
}

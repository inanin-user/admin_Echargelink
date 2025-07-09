import React, { useCallback, useState } from "react";
import { Button } from "../ui/button";
import { MdFileUpload } from "react-icons/md";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { useDropzone } from "react-dropzone";
import { X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "../ui/progress";

interface UploadedFile {
    originalName: string;
    savedAs: string;
  }

const UploadComponent = ({
  filePath,
  fetchFiles,
}: {
  filePath: string;
  fetchFiles: () => Promise<void>;
}) => {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // setFiles(acceptedFiles);
    setFiles((prev) => {
      const newFiles = acceptedFiles.filter(
        (newFile) =>
          !prev.some((existingFile) => existingFile.name === newFile.name)
      );
      return [...prev, ...newFiles];
    });
    // Handle your file upload logic here
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const removeFile = (indexToRemove: number) => {
    setFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  console.log(files);
  const handleUploadButton = async () => {
    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });
    formData.append("filePath", filePath);

    try {
      const response = await new Promise<{ files: UploadedFile[] }>(
        (resolve, reject) => {
          const xhr = new XMLHttpRequest();

          xhr.upload.addEventListener("progress", (event) => {
            if (event.lengthComputable) {
              const progress = Math.round((event.loaded * 100) / event.total);
              setUploadProgress(progress);
            }
          });

          xhr.addEventListener("load", () => {
            if (xhr.status === 200) {
              resolve(JSON.parse(xhr.response));
            } else {
              reject(new Error("Upload failed"));
            }
          });

          xhr.addEventListener("error", () => {
            reject(new Error("Upload failed"));
          });

          xhr.open("POST", "/api/filesystem/upload");
          xhr.send(formData);
        }
      );

      // Show renamed files in toast if any
      const renamedFiles = response.files.filter(
        (f) => f.originalName !== f.savedAs
      );
      if (renamedFiles.length > 0) {
        toast({
          title: "Files Uploaded with Modifications",
          description: (
            <div className="mt-2">
              {renamedFiles.map((file, i) => (
                <div key={i} className="text-sm">
                  "{file.originalName}" saved as "{file.savedAs}"
                </div>
              ))}
            </div>
          ),
          duration: 5000,
        });
      } else {
        toast({
          title: "Success",
          description: "Files uploaded successfully",
        });
      }

      setFiles([]);
      fetchFiles()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload files",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="gap-2" variant="outline">
          <MdFileUpload className="text-xl" />
          Upload
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Files</DialogTitle>
          <DialogDescription>
            Drag and drop files here or click to select files
          </DialogDescription>
        </DialogHeader>

        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
            ${isDragActive ? "border-primary bg-primary/10" : "border-gray-300"}`}
        >
          <input {...getInputProps()} />
          {isDragActive ? (
            <p>Drop the files here...</p>
          ) : (
            <div className="space-y-2">
              <MdFileUpload className="mx-auto text-3xl text-gray-400" />
              <p>Drag & drop files here, or click to select files</p>
            </div>
          )}
        </div>

        {files.length > 0 && (
          <div className="mt-4">
            <h4 className="text-sm font-medium">Selected Files:</h4>
            <ul className="mt-2 text-sm space-y-2">
              {files.map((file, index) => (
                <li
                  key={index}
                  className="flex items-center justify-between bg-gray-50 p-2 rounded-md"
                >
                  <span className="truncate">{file.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(index);
                    }}
                    className="h-8 w-8 p-0 hover:bg-gray-200"
                    disabled={isUploading}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {isUploading && (
          <div className="space-y-2">
            <Progress value={uploadProgress} className="w-full" />
            <p className="text-sm text-gray-500 text-center">
              Uploading... {uploadProgress}%
            </p>
          </div>
        )}

        <Button
          disabled={files.length === 0 || isUploading}
          onClick={handleUploadButton}
        >
          {isUploading
            ? "Uploading..."
            : `Upload ${files.length > 0 ? `(${files.length})` : ""}`}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default UploadComponent;

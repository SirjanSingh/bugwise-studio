import { useCallback, useState } from "react";
import { Upload, FileCode } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { mockApi } from "@/api/mockApi";
import { useToast } from "@/hooks/use-toast";

export const FileUpload = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleFile = async (file: File) => {
    if (!file.name.endsWith(".py")) {
      toast({
        title: "Invalid file type",
        description: "Please upload a Python (.py) file",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const { runId, code } = await mockApi.uploadFile(file);
      localStorage.setItem("currentCode", code);
      navigate("/editor");
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className={`glass rounded-xl p-12 border-2 transition-all ${
        isDragging ? "border-primary glow" : "border-border"
      }`}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <motion.div
          animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
          className="p-4 rounded-full bg-primary/10 text-primary"
        >
          {uploading ? (
            <div className="animate-spin">
              <FileCode className="w-8 h-8" />
            </div>
          ) : (
            <Upload className="w-8 h-8" />
          )}
        </motion.div>

        <div>
          <h3 className="text-xl font-semibold mb-2">
            {uploading ? "Uploading..." : "Upload Python File"}
          </h3>
          <p className="text-muted-foreground">
            Drag and drop your .py file here, or click to browse
          </p>
        </div>

        <label className="cursor-pointer">
          <input
            type="file"
            accept=".py"
            onChange={onChange}
            className="hidden"
            disabled={uploading}
          />
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            Select File
          </motion.div>
        </label>
      </div>
    </motion.div>
  );
};

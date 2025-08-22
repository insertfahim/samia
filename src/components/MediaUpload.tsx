"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Upload,
    Image,
    FileText,
    Video,
    X,
    CheckCircle,
    AlertCircle,
    Loader2,
    Eye,
    Download,
    Trash2,
} from "lucide-react";

interface MediaFile {
    id: string;
    url: string;
    thumbnailUrl?: string;
    filename: string;
    type: "PHOTO" | "DOCUMENT" | "VIDEO";
    size: number;
    mimeType: string;
    description?: string;
    isPublic: boolean;
    uploadedAt: string;
}

interface MediaUploadProps {
    tripId?: string;
    onUploadComplete?: (media: MediaFile) => void;
    onMediaDelete?: (mediaId: string) => void;
    existingMedia?: MediaFile[];
    maxFiles?: number;
    allowedTypes?: string[];
    maxFileSize?: number; // in MB
}

export default function MediaUpload({
    tripId,
    onUploadComplete,
    onMediaDelete,
    existingMedia = [],
    maxFiles = 10,
    allowedTypes = ["image/*", "application/pdf", "video/*"],
    maxFileSize = 20,
}: MediaUploadProps) {
    const [isDragOver, setIsDragOver] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState<{
        [key: string]: number;
    }>({});
    const [errors, setErrors] = useState<string[]>([]);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [descriptions, setDescriptions] = useState<{ [key: string]: string }>(
        {}
    );
    const [publicSettings, setPublicSettings] = useState<{
        [key: string]: boolean;
    }>({});

    const validateFile = (file: File): string | null => {
        // Check file size
        if (file.size > maxFileSize * 1024 * 1024) {
            return `File size must be less than ${maxFileSize}MB`;
        }

        // Check file type
        const isValidType = allowedTypes.some((type) => {
            if (type.endsWith("/*")) {
                const baseType = type.replace("/*", "");
                return file.type.startsWith(baseType);
            }
            return file.type === type;
        });

        if (!isValidType) {
            return "File type not allowed";
        }

        return null;
    };

    const handleFileSelect = useCallback(
        (files: FileList | File[]) => {
            const fileArray = Array.from(files);
            const newErrors: string[] = [];
            const validFiles: File[] = [];

            fileArray.forEach((file) => {
                const error = validateFile(file);
                if (error) {
                    newErrors.push(`${file.name}: ${error}`);
                } else {
                    validFiles.push(file);
                }
            });

            setErrors(newErrors);
            setSelectedFiles((prev) => [...prev, ...validFiles]);

            // Initialize descriptions and public settings for new files
            validFiles.forEach((file) => {
                const fileId = `${file.name}-${file.size}`;
                setDescriptions((prev) => ({ ...prev, [fileId]: "" }));
                setPublicSettings((prev) => ({ ...prev, [fileId]: false }));
            });
        },
        [allowedTypes, maxFileSize]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragOver(false);
            handleFileSelect(e.dataTransfer.files);
        },
        [handleFileSelect]
    );

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            handleFileSelect(e.target.files);
        }
    };

    const removeFile = (file: File) => {
        setSelectedFiles((prev) => prev.filter((f) => f !== file));
        const fileId = `${file.name}-${file.size}`;
        setDescriptions((prev) => {
            const newDescriptions = { ...prev };
            delete newDescriptions[fileId];
            return newDescriptions;
        });
        setPublicSettings((prev) => {
            const newSettings = { ...prev };
            delete newSettings[fileId];
            return newSettings;
        });
    };

    const uploadFiles = async () => {
        if (selectedFiles.length === 0) return;

        setUploading(true);
        setUploadProgress({});

        try {
            const uploadPromises = selectedFiles.map(async (file) => {
                const fileId = `${file.name}-${file.size}`;

                const formData = new FormData();
                formData.append("file", file);
                if (tripId) formData.append("tripId", tripId);
                formData.append("description", descriptions[fileId] || "");
                formData.append(
                    "isPublic",
                    publicSettings[fileId] ? "true" : "false"
                );

                const response = await fetch("/api/media", {
                    method: "POST",
                    body: formData,
                });

                if (!response.ok) {
                    throw new Error(`Failed to upload ${file.name}`);
                }

                const data = await response.json();
                return data.media;
            });

            const uploadedMedia = await Promise.all(uploadPromises);

            // Call onUploadComplete for each uploaded file
            uploadedMedia.forEach((media) => {
                if (onUploadComplete) {
                    onUploadComplete(media);
                }
            });

            // Clear selected files
            setSelectedFiles([]);
            setDescriptions({});
            setPublicSettings({});
            setErrors([]);
        } catch (error) {
            console.error("Upload error:", error);
            setErrors([
                error instanceof Error ? error.message : "Upload failed",
            ]);
        } finally {
            setUploading(false);
            setUploadProgress({});
        }
    };

    const getFileIcon = (file: File) => {
        if (file.type.startsWith("image/"))
            return <Image className="w-6 h-6" />;
        if (file.type.startsWith("video/"))
            return <Video className="w-6 h-6" />;
        return <FileText className="w-6 h-6" />;
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    const getMediaIcon = (media: MediaFile) => {
        switch (media.type) {
            case "PHOTO":
                return <Image className="w-6 h-6" />;
            case "VIDEO":
                return <Video className="w-6 h-6" />;
            case "DOCUMENT":
                return <FileText className="w-6 h-6" />;
            default:
                return <FileText className="w-6 h-6" />;
        }
    };

    return (
        <div className="space-y-6">
            {/* Upload Area */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Upload className="w-5 h-5" />
                        Upload Media
                    </CardTitle>
                    <CardDescription>
                        Upload photos, videos, and documents for your trip.
                        Maximum file size: {maxFileSize}MB
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {/* Drag & Drop Area */}
                    <div
                        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                            isDragOver
                                ? "border-blue-500 bg-blue-50"
                                : "border-gray-300 hover:border-gray-400"
                        }`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-lg font-medium text-gray-900 mb-2">
                            Drop files here or click to browse
                        </p>
                        <p className="text-sm text-gray-600 mb-4">
                            Supports images, videos, and PDF documents
                        </p>
                        <Button
                            variant="outline"
                            onClick={() =>
                                document.getElementById("file-input")?.click()
                            }
                            disabled={uploading}
                        >
                            Choose Files
                        </Button>
                        <input
                            id="file-input"
                            type="file"
                            multiple
                            accept={allowedTypes.join(",")}
                            onChange={handleFileInputChange}
                            className="hidden"
                            disabled={uploading}
                        />
                    </div>

                    {/* Error Messages */}
                    {errors.length > 0 && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <div className="flex items-center gap-2 text-red-800 mb-2">
                                <AlertCircle className="w-4 h-4" />
                                <span className="font-medium">
                                    Upload Errors:
                                </span>
                            </div>
                            <ul className="text-sm text-red-700 space-y-1">
                                {errors.map((error, index) => (
                                    <li key={index}>{error}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Selected Files */}
                    {selectedFiles.length > 0 && (
                        <div className="mt-6">
                            <h4 className="font-medium mb-3">
                                Selected Files ({selectedFiles.length})
                            </h4>
                            <div className="space-y-3">
                                {selectedFiles.map((file, index) => {
                                    const fileId = `${file.name}-${file.size}`;
                                    return (
                                        <div
                                            key={index}
                                            className="flex items-center gap-3 p-3 border rounded-lg"
                                        >
                                            {getFileIcon(file)}
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-sm truncate">
                                                    {file.name}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {formatFileSize(file.size)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    placeholder="Description (optional)"
                                                    value={
                                                        descriptions[fileId] ||
                                                        ""
                                                    }
                                                    onChange={(e) =>
                                                        setDescriptions(
                                                            (prev) => ({
                                                                ...prev,
                                                                [fileId]:
                                                                    e.target
                                                                        .value,
                                                            })
                                                        )
                                                    }
                                                    className="w-32 text-xs"
                                                />
                                                <Label className="flex items-center gap-1 text-xs">
                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            publicSettings[
                                                                fileId
                                                            ] || false
                                                        }
                                                        onChange={(e) =>
                                                            setPublicSettings(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    [fileId]:
                                                                        e.target
                                                                            .checked,
                                                                })
                                                            )
                                                        }
                                                        className="w-3 h-3"
                                                    />
                                                    Public
                                                </Label>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        removeFile(file)
                                                    }
                                                    className="text-red-600 hover:text-red-700"
                                                >
                                                    <X className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <Button
                                onClick={uploadFiles}
                                disabled={
                                    uploading || selectedFiles.length === 0
                                }
                                className="mt-4"
                            >
                                {uploading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="w-4 h-4 mr-2" />
                                        Upload {selectedFiles.length} File
                                        {selectedFiles.length !== 1 ? "s" : ""}
                                    </>
                                )}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Existing Media */}
            {existingMedia.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Uploaded Media ({existingMedia.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {existingMedia.map((media) => (
                                <div
                                    key={media.id}
                                    className="border rounded-lg p-3"
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            {getMediaIcon(media)}
                                            <div className="min-w-0">
                                                <p className="font-medium text-sm truncate">
                                                    {media.filename}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {formatFileSize(media.size)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            {media.isPublic && (
                                                <Badge
                                                    variant="secondary"
                                                    className="text-xs"
                                                >
                                                    Public
                                                </Badge>
                                            )}
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    onMediaDelete?.(media.id)
                                                }
                                                className="text-red-600 hover:text-red-700"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    {media.description && (
                                        <p className="text-sm text-gray-600 mb-2">
                                            {media.description}
                                        </p>
                                    )}

                                    {media.type === "PHOTO" && (
                                        <div className="relative h-32 rounded overflow-hidden">
                                            <img
                                                src={
                                                    media.thumbnailUrl ||
                                                    media.url
                                                }
                                                alt={
                                                    media.description ||
                                                    media.filename
                                                }
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}

                                    <div className="flex items-center gap-2 mt-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                window.open(media.url, "_blank")
                                            }
                                        >
                                            <Eye className="w-4 h-4 mr-1" />
                                            View
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                const link =
                                                    document.createElement("a");
                                                link.href = media.url;
                                                link.download = media.filename;
                                                link.click();
                                            }}
                                        >
                                            <Download className="w-4 h-4 mr-1" />
                                            Download
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

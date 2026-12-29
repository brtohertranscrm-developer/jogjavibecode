import { Image } from "@unpic/react";
import { CheckCircle, Loader2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { compressImageFiles } from "@/lib/image-compression";
import { normalizeResourceHttpUrl } from "@/lib/resources-form";
import { uploadErrorMessage } from "@/lib/upload-error";
import { useUploadThing } from "@/lib/uploadthing-client";

interface CoverImageUploaderProps {
  disabled?: boolean;
  onChange: (url: string) => void;
  onError: (error: string) => void;
  value: string;
}

type ImageInputMode = "upload" | "url";

function isParsableUrl(candidate: string): boolean {
  try {
    return new URL(candidate) instanceof URL;
  } catch {
    return false;
  }
}

export function CoverImageUploader({
  value,
  onChange,
  onError,
  disabled = false,
}: CoverImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  // A ref, not state: the UploadThing callbacks close over the render that
  // started the upload, so they could never see a timer stored in state.
  const uploadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearUploadTimeout = () => {
    if (uploadTimeoutRef.current) {
      clearTimeout(uploadTimeoutRef.current);
      uploadTimeoutRef.current = null;
    }
  };
  // Clear a pending timer on unmount so its toast can't fire after the modal closes.
  useEffect(
    () => () => {
      if (uploadTimeoutRef.current) {
        clearTimeout(uploadTimeoutRef.current);
      }
    },
    []
  );
  const [imageUrl, setImageUrl] = useState("");
  const [mode, setMode] = useState<ImageInputMode>("upload");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { startUpload } = useUploadThing("projectImageUploader", {
    onUploadBegin: () => {
      setIsUploading(true);
      onError("");
      clearUploadTimeout();
      uploadTimeoutRef.current = setTimeout(() => {
        uploadTimeoutRef.current = null;
        setIsUploading(false);
        onError("Upload timed out. Please try again.");
      }, 120_000);
    },
    onClientUploadComplete: (res) => {
      clearUploadTimeout();
      setIsUploading(false);
      onError("");

      if (res && Array.isArray(res) && res.length > 0) {
        const [uploadResult] = res;
        const uploadedUrl = uploadResult.ufsUrl;
        if (uploadedUrl) {
          onChange(uploadedUrl);
        } else {
          onError("Upload completed but no URL received. Please try again.");
        }
      } else {
        onError(
          "Upload completed but response format is invalid. Please try again."
        );
      }
    },
    onUploadError: (error) => {
      clearUploadTimeout();
      setIsUploading(false);
      onError(uploadErrorMessage(error));
    },
  });

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || disabled || isUploading) {
      return;
    }
    const compressed = await compressImageFiles([file]);
    await startUpload(compressed);
  };

  const handleUrlSubmit = () => {
    const normalized = normalizeResourceHttpUrl(imageUrl);
    if (!normalized) {
      onError("URL gambar tidak boleh kosong");
      return;
    }

    if (isParsableUrl(normalized)) {
      onChange(normalized);
      onError("");
    } else {
      onError("URL gambar tidak valid");
    }
  };

  const handleRemoveImage = () => {
    onChange("");
    setImageUrl("");
    onError("");
  };

  return (
    <div className="space-y-4">
      {/* biome-ignore lint/a11y/noLabelWithoutControl: section heading for a composite upload/URL tabs control with no single input to bind */}
      <Label>Cover Image *</Label>

      {value ? (
        // Image preview with remove button
        <div className="space-y-4">
          <div className="relative">
            <div className="aspect-video">
              <Image
                alt="Event cover preview"
                className="h-full w-full rounded-lg object-cover shadow-md"
                height={450}
                src={value}
                width={800}
              />
            </div>
            <Button
              className="absolute top-2 right-2"
              disabled={disabled}
              onClick={handleRemoveImage}
              size="sm"
              type="button"
              variant="destructive"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
            <CheckCircle className="h-4 w-4" />
            <span>Image uploaded successfully!</span>
          </div>
        </div>
      ) : (
        // Upload/URL input tabs
        <Tabs
          className="w-full"
          onValueChange={(v) => setMode(v as ImageInputMode)}
          value={mode}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger disabled={disabled} value="upload">
              Upload File
            </TabsTrigger>
            <TabsTrigger disabled={disabled} value="url">
              Image URL
            </TabsTrigger>
          </TabsList>

          <TabsContent className="mt-4" value="upload">
            <div className="border-field rounded-lg border-2 border-dashed p-6">
              <div className="text-center">
                {isUploading ? (
                  <Loader2 className="text-primary mx-auto h-12 w-12 animate-spin" />
                ) : (
                  <Upload className="text-muted-foreground mx-auto h-12 w-12" />
                )}
                <div className="mt-4">
                  {isUploading ? (
                    <div className="space-y-2">
                      <div className="bg-primary text-primary-foreground rounded-md px-4 py-2">
                        <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
                        Uploading...
                      </div>
                      <p className="text-muted-foreground text-sm">
                        Please wait while your image is being uploaded
                      </p>
                    </div>
                  ) : (
                    <>
                      <input
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={disabled || isUploading}
                        onChange={(e) => {
                          void handleFileChange(e);
                        }}
                        ref={fileInputRef}
                        type="file"
                      />
                      <Button
                        disabled={disabled || isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        type="button"
                      >
                        Choose File
                      </Button>
                    </>
                  )}
                </div>
                <p className="text-muted-foreground mt-2 text-sm">
                  {isUploading
                    ? "Uploading your cover image..."
                    : "Upload a cover image for your event (max 4MB)"}
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent className="mt-4" value="url">
            <div className="space-y-4">
              <div className="space-y-2">
                <Input
                  disabled={disabled}
                  inputMode="url"
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  type="text"
                  value={imageUrl}
                />
                <p className="text-muted-foreground text-xs">
                  Masukkan URL gambar cover event
                </p>
              </div>
              <Button
                disabled={disabled || !imageUrl.trim()}
                onClick={handleUrlSubmit}
                type="button"
              >
                Use This URL
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

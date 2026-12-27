import { useCallback, useState } from "react";

export type UploadEndpoint =
  "projectImageUploader" | "blogImageUploader" | "avatarUploader";

export interface UploadedFileResult {
  key: string;
  name: string;
  serverData: {
    key: string;
    name: string;
    uploadedBy: string;
    url: string;
  };
  ufsUrl: string;
  url: string;
}

export interface UploadProgressEvent {
  file: File;
  progress: number;
}

export interface UploadFilesOptions {
  files: File[];
  onUploadProgress?: (event: UploadProgressEvent) => void;
  signal?: AbortSignal;
}

export interface CodedUploadError extends Error {
  code?: string;
}

function createCodedError(message: string, code?: string): CodedUploadError {
  const error = new Error(message) as CodedUploadError;
  if (code) {
    error.code = code;
  }
  return error;
}

function createAbortError(): DOMException {
  return new DOMException("The operation was aborted.", "AbortError");
}

function parseErrorPayload(rawText: string, status: number): CodedUploadError {
  try {
    const parsed = JSON.parse(rawText) as { code?: unknown; error?: unknown };
    const code = typeof parsed.code === "string" ? parsed.code : undefined;
    const message =
      typeof parsed.error === "string" && parsed.error.trim().length > 0
        ? parsed.error
        : `Upload failed with status ${status}`;
    return createCodedError(message, code);
  } catch {
    return createCodedError(`Upload failed with status ${status}`);
  }
}

export function uploadFiles(
  endpoint: UploadEndpoint,
  options: UploadFilesOptions
): Promise<UploadedFileResult[]> {
  const { files, signal, onUploadProgress } = options;
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/upload?endpoint=${encodeURIComponent(endpoint)}`);
    xhr.withCredentials = true;

    const cleanup = () => {
      if (signal) {
        signal.removeEventListener("abort", handleAbort);
      }
    };

    const handleAbort = () => {
      xhr.abort();
      cleanup();
      reject(createAbortError());
    };

    if (signal) {
      signal.addEventListener("abort", handleAbort, { once: true });
    }

    const [firstFile] = files;
    if (onUploadProgress && firstFile) {
      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable || event.total <= 0) {
          return;
        }
        onUploadProgress({
          file: firstFile,
          progress: Math.min(
            100,
            Math.round((event.loaded / event.total) * 100)
          ),
        });
      };
    }

    xhr.onload = () => {
      cleanup();
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText) as UploadedFileResult[];
          resolve(parsed);
        } catch {
          reject(createCodedError("Invalid upload response"));
        }
        return;
      }
      reject(parseErrorPayload(xhr.responseText, xhr.status));
    };

    xhr.onerror = () => {
      cleanup();
      reject(createCodedError("Network error during upload"));
    };

    xhr.onabort = () => {
      cleanup();
      reject(createAbortError());
    };

    const formData = new FormData();
    for (const file of files) {
      formData.append("files", file);
    }
    xhr.send(formData);
  });
}

export interface UseUploadThingOptions {
  onClientUploadComplete?: (res: UploadedFileResult[]) => void;
  onUploadBegin?: (fileName: string) => void;
  onUploadError?: (error: CodedUploadError) => void;
  onUploadProgress?: (progress: number) => void;
}

export function useUploadThing(
  endpoint: UploadEndpoint,
  options: UseUploadThingOptions = {}
) {
  const [isUploading, setIsUploading] = useState(false);

  const startUpload = useCallback(
    async (files: File[]): Promise<UploadedFileResult[] | undefined> => {
      if (files.length === 0) {
        return [];
      }

      setIsUploading(true);
      options.onUploadBegin?.(files[0]?.name ?? "");
      try {
        const result = await uploadFiles(endpoint, {
          files,
          onUploadProgress: ({ progress }) => {
            options.onUploadProgress?.(progress);
          },
        });
        options.onClientUploadComplete?.(result);
        return result;
      } catch (error) {
        const normalized =
          error instanceof Error
            ? (error as CodedUploadError)
            : createCodedError("Upload failed");
        options.onUploadError?.(normalized);
        return undefined;
      } finally {
        setIsUploading(false);
      }
    },
    [
      endpoint,
      options.onClientUploadComplete,
      options.onUploadBegin,
      options.onUploadError,
      options.onUploadProgress,
    ]
  );

  return { startUpload, isUploading };
}

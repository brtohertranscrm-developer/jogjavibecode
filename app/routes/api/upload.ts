import { createFileRoute } from "@tanstack/react-router";
import type { R2UploadFolder } from "@/lib/server/r2";

type UploadEndpoint =
  "projectImageUploader" | "blogImageUploader" | "avatarUploader";

interface EndpointLimits {
  folder: R2UploadFolder;
  maxBytes: number;
  maxFileCount: number;
}

const ENDPOINT_LIMITS: Record<UploadEndpoint, EndpointLimits> = {
  projectImageUploader: {
    folder: "projects",
    maxFileCount: 10,
    maxBytes: 4 * 1024 * 1024,
  },
  blogImageUploader: {
    folder: "blog",
    maxFileCount: 1,
    maxBytes: 4 * 1024 * 1024,
  },
  avatarUploader: {
    folder: "avatars",
    maxFileCount: 1,
    maxBytes: 2 * 1024 * 1024,
  },
};

function isUploadEndpoint(value: string | null): value is UploadEndpoint {
  return value !== null && value in ENDPOINT_LIMITS;
}

function errorResponse(status: number, code: string, error: string) {
  return Response.json({ code, error }, { status });
}

interface UploadedFileResponse {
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

interface ValidatedFile {
  bytes: Uint8Array;
  ext: string;
  mime: string;
  name: string;
}

function toUploadedResponse(
  key: string,
  name: string,
  url: string,
  userId: string
): UploadedFileResponse {
  return {
    key,
    name,
    url,
    ufsUrl: url,
    serverData: { uploadedBy: userId, url, key, name },
  };
}

async function validateUploadFiles(
  files: File[],
  limits: EndpointLimits
): Promise<{ files: ValidatedFile[] } | { error: Response }> {
  if (files.length === 0) {
    return { error: errorResponse(400, "BAD_REQUEST", "No files provided") };
  }
  if (files.length > limits.maxFileCount) {
    return {
      error: errorResponse(
        400,
        "TOO_MANY_FILES",
        `Upload at most ${limits.maxFileCount} files at once`
      ),
    };
  }

  const { readFileBytes, SNIFFED_IMAGE_EXTENSION, sniffImageMime } =
    await import("@/lib/image-sniff");

  const validated: ValidatedFile[] = [];
  for (const file of files) {
    if (file.size > limits.maxBytes) {
      return {
        error: errorResponse(
          413,
          "TOO_LARGE",
          `File exceeds ${Math.round(limits.maxBytes / (1024 * 1024))}MB limit`
        ),
      };
    }
    // biome-ignore lint/performance/noAwaitInLoops: reading files sequentially avoids spiking memory on small VPS instances
    const bytes = await readFileBytes(file);
    const mime = sniffImageMime(bytes);
    if (!mime) {
      return {
        error: errorResponse(
          400,
          "InvalidFileType",
          "Only JPG, PNG, and WebP images are allowed"
        ),
      };
    }
    validated.push({
      bytes,
      mime,
      ext: SNIFFED_IMAGE_EXTENSION[mime],
      name: file.name || "image",
    });
  }
  return { files: validated };
}

async function uploadBatchToR2(
  validated: ValidatedFile[],
  endpoint: UploadEndpoint,
  folder: R2UploadFolder,
  userId: string
): Promise<UploadedFileResponse[]> {
  const [{ buildR2ObjectKey, uploadToR2 }, { recordProjectUpload }] =
    await Promise.all([
      import("@/lib/server/r2"),
      import("@/lib/server/project-uploads"),
    ]);

  const results: UploadedFileResponse[] = [];
  for (const item of validated) {
    const key = buildR2ObjectKey(folder, item.ext);
    // biome-ignore lint/performance/noAwaitInLoops: sequential uploads keep R2 memory and concurrency bounded
    const uploaded = await uploadToR2({
      key,
      body: item.bytes,
      contentType: item.mime,
    });
    if (endpoint === "projectImageUploader") {
      await recordProjectUpload({
        key: uploaded.key,
        url: uploaded.url,
        userId,
      });
    }
    results.push(
      toUploadedResponse(uploaded.key, item.name, uploaded.url, userId)
    );
  }
  return results;
}

async function uploadBatchToUploadthing(
  validated: ValidatedFile[],
  endpoint: UploadEndpoint,
  folder: R2UploadFolder,
  userId: string,
  token: string
): Promise<UploadedFileResponse[]> {
  const [{ UTApi }, { recordProjectUpload }] = await Promise.all([
    import("uploadthing/server"),
    import("@/lib/server/project-uploads"),
  ]);
  const utapi = new UTApi({ token });
  const results: UploadedFileResponse[] = [];

  for (const item of validated) {
    const buffer = new ArrayBuffer(item.bytes.byteLength);
    new Uint8Array(buffer).set(item.bytes);
    const safeFile = new File([buffer], `${folder}${item.ext}`, {
      type: item.mime,
      lastModified: Date.now(),
    });
    // biome-ignore lint/performance/noAwaitInLoops: sequential fallback uploads keep memory bounded
    const uploaded = await utapi.uploadFiles(safeFile);
    const payload = Array.isArray(uploaded) ? uploaded[0] : uploaded;
    if (!payload || payload.error || !payload.data) {
      throw new Error(payload?.error?.message ?? "Upload failed");
    }
    const url = payload.data.ufsUrl ?? payload.data.url;
    if (!(url && payload.data.key)) {
      throw new Error("Upload failed");
    }
    if (endpoint === "projectImageUploader") {
      await recordProjectUpload({ key: payload.data.key, url, userId });
    }
    results.push(toUploadedResponse(payload.data.key, item.name, url, userId));
  }
  return results;
}

async function handleUploadRequest(request: Request): Promise<Response> {
  const endpointParam = new URL(request.url).searchParams.get("endpoint");
  if (!isUploadEndpoint(endpointParam)) {
    return errorResponse(400, "BAD_REQUEST", "Invalid upload endpoint");
  }
  const limits = ENDPOINT_LIMITS[endpointParam];

  const [
    { getServerRuntimeSecrets },
    { requireUser },
    { mutationBlockReason },
    { isR2Configured },
  ] = await Promise.all([
    import("@/lib/server/runtime-secrets"),
    import("@/lib/server/auth"),
    import("@/lib/server/account-status"),
    import("@/lib/server/r2"),
  ]);

  let userId: string;
  try {
    userId = (await requireUser()).id;
  } catch {
    return errorResponse(401, "UNAUTHORIZED", "Authentication required");
  }

  const blocked = await mutationBlockReason(userId);
  if (blocked) {
    return errorResponse(403, "FORBIDDEN", blocked);
  }

  const useR2 = isR2Configured();
  const uploadthingToken = getServerRuntimeSecrets().uploadthingToken.trim();
  if (!(useR2 || uploadthingToken)) {
    return errorResponse(
      503,
      "UPLOAD_NOT_CONFIGURED",
      "Upload service not configured"
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse(400, "BAD_REQUEST", "Expected multipart form data");
  }

  const files = formData
    .getAll("files")
    .filter((entry): entry is File => entry instanceof File);
  const check = await validateUploadFiles(files, limits);
  if ("error" in check) {
    return check.error;
  }

  try {
    const results = useR2
      ? await uploadBatchToR2(check.files, endpointParam, limits.folder, userId)
      : await uploadBatchToUploadthing(
          check.files,
          endpointParam,
          limits.folder,
          userId,
          uploadthingToken
        );
    return Response.json(results);
  } catch (error) {
    console.error("[api/upload] Upload failed:", error);
    return errorResponse(500, "UPLOAD_FAILED", "Upload failed");
  }
}

export const Route = createFileRoute("/api/upload")({
  server: {
    handlers: {
      POST: ({ request }) => handleUploadRequest(request),
    },
  },
});

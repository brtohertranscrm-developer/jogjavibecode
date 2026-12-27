import { getServerRuntimeSecrets } from "@/lib/server/runtime-secrets";

export type R2UploadFolder = "projects" | "blog" | "avatars" | "testimonials";

interface R2Config {
  accessKeyId: string;
  accountId: string;
  bucketName: string;
  publicUrl: string;
  secretAccessKey: string;
}

const REGION = "auto";
const SERVICE = "s3";
const TRAILING_SLASHES_RE = /\/+$/u;
const textEncoder = new TextEncoder();

function readR2Config(): R2Config | null {
  const secrets = getServerRuntimeSecrets();
  const accountId = secrets.r2AccountId.trim();
  const accessKeyId = secrets.r2AccessKeyId.trim();
  const secretAccessKey = secrets.r2SecretAccessKey.trim();
  const bucketName = secrets.r2BucketName.trim();
  const publicUrl = secrets.r2PublicUrl.trim().replace(TRAILING_SLASHES_RE, "");

  if (
    !(accountId && accessKeyId && secretAccessKey && bucketName && publicUrl)
  ) {
    return null;
  }

  return { accountId, accessKeyId, secretAccessKey, bucketName, publicUrl };
}

export function isR2Configured(): boolean {
  return readR2Config() !== null;
}

export function buildR2ObjectKey(folder: R2UploadFolder, ext: string): string {
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const normalizedExt = ext.startsWith(".") ? ext : `.${ext}`;
  return `${folder}/${year}/${month}/${crypto.randomUUID()}${normalizedExt}`;
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return copy;
}

async function sha256Hex(data: Uint8Array | string): Promise<string> {
  const bytes = typeof data === "string" ? textEncoder.encode(data) : data;
  return toHex(await crypto.subtle.digest("SHA-256", toArrayBuffer(bytes)));
}

async function hmacSha256(
  key: ArrayBuffer | Uint8Array,
  message: string
): Promise<ArrayBuffer> {
  const keyBytes = key instanceof Uint8Array ? toArrayBuffer(key) : key;
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return crypto.subtle.sign("HMAC", cryptoKey, textEncoder.encode(message));
}

function formatAmzDate(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString();
  const compact = iso.replace(/[-:]/gu, "").split(".")[0] ?? "";
  return {
    amzDate: `${compact}Z`,
    dateStamp: compact.slice(0, 8),
  };
}

function encodeObjectKey(key: string): string {
  return key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

async function signR2Request(input: {
  config: R2Config;
  method: "PUT" | "DELETE";
  key: string;
  payloadHash: string;
  extraHeaders?: Record<string, string>;
}): Promise<{ url: string; headers: Record<string, string> }> {
  const host = `${input.config.accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeURIComponent(input.config.bucketName)}/${encodeObjectKey(input.key)}`;
  const url = `https://${host}${canonicalUri}`;
  const { amzDate, dateStamp } = formatAmzDate(new Date());

  const headersToSign: Record<string, string> = {
    host,
    "x-amz-content-sha256": input.payloadHash,
    "x-amz-date": amzDate,
  };
  for (const [name, value] of Object.entries(input.extraHeaders ?? {})) {
    headersToSign[name.toLowerCase()] = value.trim();
  }

  const sortedNames = Object.keys(headersToSign).sort();
  const canonicalHeaders = sortedNames
    .map((name) => `${name}:${headersToSign[name]}\n`)
    .join("");
  const signedHeaders = sortedNames.join(";");

  const canonicalRequest = [
    input.method,
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    input.payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${REGION}/${SERVICE}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    await sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = await hmacSha256(
    textEncoder.encode(`AWS4${input.config.secretAccessKey}`),
    dateStamp
  );
  const kRegion = await hmacSha256(kDate, REGION);
  const kService = await hmacSha256(kRegion, SERVICE);
  const kSigning = await hmacSha256(kService, "aws4_request");
  const signature = toHex(await hmacSha256(kSigning, stringToSign));

  const authorization = `AWS4-HMAC-SHA256 Credential=${input.config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const requestHeaders: Record<string, string> = {
    Authorization: authorization,
    "x-amz-content-sha256": input.payloadHash,
    "x-amz-date": amzDate,
    ...(input.extraHeaders ?? {}),
  };

  return { url, headers: requestHeaders };
}

export async function uploadToR2(input: {
  key: string;
  body: Uint8Array;
  contentType: string;
}): Promise<{ key: string; url: string }> {
  const config = readR2Config();
  if (!config) {
    throw new Error("Cloudflare R2 is not configured");
  }

  const payloadHash = await sha256Hex(input.body);
  const { url, headers } = await signR2Request({
    config,
    method: "PUT",
    key: input.key,
    payloadHash,
    extraHeaders: {
      "Content-Type": input.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });

  const response = await fetch(url, {
    method: "PUT",
    headers,
    body: toArrayBuffer(input.body),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    console.error(
      `[r2] PUT failed (${response.status}): ${errorText.slice(0, 300)}`
    );
    throw new Error(`R2 upload failed (${response.status})`);
  }

  return {
    key: input.key,
    url: `${config.publicUrl}/${encodeObjectKey(input.key)}`,
  };
}

export async function deleteFromR2(
  keys: string[]
): Promise<{ success: boolean; deletedCount: number }> {
  const uniqueKeys = [
    ...new Set(keys.map((key) => key.trim()).filter(Boolean)),
  ];
  if (uniqueKeys.length === 0) {
    return { success: true, deletedCount: 0 };
  }

  const config = readR2Config();
  if (!config) {
    throw new Error("Cloudflare R2 is not configured");
  }

  const emptyPayloadHash = await sha256Hex("");
  let deletedCount = 0;

  for (const key of uniqueKeys) {
    // biome-ignore lint/performance/noAwaitInLoops: sequential deletes keep R2 request concurrency bounded on small VPS/worker limits
    const { url, headers } = await signR2Request({
      config,
      method: "DELETE",
      key,
      payloadHash: emptyPayloadHash,
    });
    const response = await fetch(url, {
      method: "DELETE",
      headers,
    });

    if (response.ok || response.status === 404) {
      deletedCount += 1;
    } else {
      console.error(`[r2] DELETE failed (${response.status}) for key ${key}`);
    }
  }

  return {
    success: deletedCount === uniqueKeys.length,
    deletedCount,
  };
}

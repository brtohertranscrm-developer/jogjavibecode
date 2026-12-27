import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

const secretsState = vi.hoisted(() => ({
  r2AccountId: "acct123",
  r2AccessKeyId: "AKIA_TEST",
  r2SecretAccessKey: "SECRET_TEST",
  r2BucketName: "jogjavibecode-media",
  r2PublicUrl: "https://media.jogjavibecode.my.id/",
  uploadthingToken: "",
}));

vi.mock("@/lib/server/runtime-secrets", () => ({
  getServerRuntimeSecrets: () => secretsState,
}));

const { buildR2ObjectKey, deleteFromR2, isR2Configured, uploadToR2 } =
  await import("@/lib/server/r2");

const AMZ_DATE_RE = /^\d{8}T\d{6}Z$/u;
const KEY_PATTERN = /^projects\/\d{4}\/\d{2}\/[0-9a-f-]+\.webp$/u;
const SIG_V4_RE =
  /^AWS4-HMAC-SHA256 Credential=AKIA_TEST\/\d{8}\/auto\/s3\/aws4_request, SignedHeaders=cache-control;content-type;host;x-amz-content-sha256;x-amz-date, Signature=[0-9a-f]{64}$/u;

beforeEach(() => {
  secretsState.r2AccountId = "acct123";
  secretsState.r2AccessKeyId = "AKIA_TEST";
  secretsState.r2SecretAccessKey = "SECRET_TEST";
  secretsState.r2BucketName = "jogjavibecode-media";
  secretsState.r2PublicUrl = "https://media.jogjavibecode.my.id/";
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isR2Configured", () => {
  it("returns true when all 5 R2 variables are populated", () => {
    expect(isR2Configured()).toBe(true);
  });

  it("returns false when any required R2 variable is missing", () => {
    secretsState.r2PublicUrl = "   ";
    expect(isR2Configured()).toBe(false);
  });
});

describe("buildR2ObjectKey", () => {
  it("builds a dated UUID key under the requested folder", () => {
    expect(buildR2ObjectKey("projects", ".webp")).toMatch(KEY_PATTERN);
  });
});

describe("uploadToR2", () => {
  it("sends a SigV4-signed PUT request and returns the public URL", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response(null, { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await uploadToR2({
      key: "projects/2026/12/sample.webp",
      body: new Uint8Array([1, 2, 3, 4]),
      contentType: "image/webp",
    });

    expect(result).toEqual({
      key: "projects/2026/12/sample.webp",
      url: "https://media.jogjavibecode.my.id/projects/2026/12/sample.webp",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [call] = fetchMock.mock.calls;
    const url = call?.[0];
    const init = call?.[1];
    expect(url).toBe(
      "https://acct123.r2.cloudflarestorage.com/jogjavibecode-media/projects/2026/12/sample.webp"
    );
    expect(init?.method).toBe("PUT");
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toMatch(SIG_V4_RE);
    expect(headers["Content-Type"]).toBe("image/webp");
    expect(headers["Cache-Control"]).toBe(
      "public, max-age=31536000, immutable"
    );
    expect(headers["x-amz-date"]).toMatch(AMZ_DATE_RE);
  });

  it("throws when R2 responds with an error status", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("AccessDenied", { status: 403 }))
    );

    await expect(
      uploadToR2({
        key: "projects/2026/12/fail.webp",
        body: new Uint8Array([1]),
        contentType: "image/webp",
      })
    ).rejects.toThrow("R2 upload failed (403)");
    consoleError.mockRestore();
  });
});

describe("deleteFromR2", () => {
  it("treats 204 and 404 responses as deleted and skips duplicates", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await deleteFromR2(["a.webp", " ", "a.webp", "b.webp"]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result).toEqual({ success: true, deletedCount: 2 });
  });
});

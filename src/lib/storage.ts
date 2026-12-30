import fs from "fs";
import path from "path";
import crypto from "crypto";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { query } from "@/lib/db";

export interface StoredFile {
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
}

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

export function isS3Configured(): boolean {
  return Boolean(
    process.env.S3_BUCKET &&
      process.env.S3_ACCESS_KEY_ID &&
      process.env.S3_SECRET_ACCESS_KEY
  );
}

export async function uploadMediaFile(
  file: File,
  folder = "uploads"
): Promise<StoredFile> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Unsupported file type. Upload JPG, PNG, WebP, GIF, or SVG.");
  }

  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    throw new Error("File exceeds 5MB limit.");
  }

  const ext = path.extname(file.name).replace(/[^a-zA-Z0-9.]/g, "") || ".jpg";
  const safeName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (isS3Configured()) {
    const client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
    });

    const objectKey = `${folder}/${safeName}`;
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: objectKey,
        Body: buffer,
        ContentType: file.type,
      })
    );

    const baseUrl = (process.env.S3_PUBLIC_BASE_URL || "").replace(/\/$/, "");
    const url = baseUrl
      ? `${baseUrl}/${objectKey}`
      : `https://${process.env.S3_BUCKET}.s3.amazonaws.com/${objectKey}`;

    return {
      filename: file.name,
      url,
      mimeType: file.type,
      sizeBytes: file.size,
    };
  }

  // Persist in database (survives GitHub/server redeploys) + write disk cache
  const storageKey = `${folder}/${safeName}`;
  await query(
    `INSERT INTO media_blobs (storage_key, mime_type, data)
     VALUES ($1, $2, $3)
     ON CONFLICT (storage_key) DO UPDATE SET mime_type = EXCLUDED.mime_type, data = EXCLUDED.data`,
    [storageKey, file.type, buffer]
  );

  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
    fs.mkdirSync(uploadDir, { recursive: true });
    const targetPath = path.join(uploadDir, safeName);
    fs.writeFileSync(targetPath, buffer);
  } catch {
    // Disk write is optional cache; DB blob is authoritative
  }

  return {
    filename: file.name,
    url: `/api/v1/media/file/${storageKey}`,
    mimeType: file.type,
    sizeBytes: file.size,
  };
}

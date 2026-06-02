import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { put } from "@vercel/blob";
import path from "path";
import fs from "fs/promises";
import sharp from "sharp";

export const dynamic = "force-dynamic";

function isVercelBlobConfigured(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

export async function POST(request: Request) {
  const formData = await request.formData();

  const file = formData.get("file") as File | null;
  const type = formData.get("type") as string;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  let processedBuffer: Buffer;
  let extension = "jpg";

  if (file.type.startsWith("image/")) {
    processedBuffer = await sharp(buffer)
      .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();
  } else {
    processedBuffer = buffer;
    extension = file.name.split(".").pop() || "bin";
  }

  const filename = `${type}_${uuidv4()}.${extension}`;

  if (isVercelBlobConfigured()) {
    const blob = await put(filename, processedBuffer, {
      access: "public",
      contentType: file.type.startsWith("image/") ? "image/jpeg" : file.type,
    });

    return NextResponse.json({ url: blob.url, filename });
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), processedBuffer);

  const url = `/uploads/${filename}`;

  return NextResponse.json({ url, filename });
}
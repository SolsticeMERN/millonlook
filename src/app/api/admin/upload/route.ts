import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { validateImageMagicBytes } from "@/lib/security";

const MAX_FILE_SIZE = 6 * 1024 * 1024; // 6 MB

export async function POST(req: NextRequest) {
  const { error } = await requireStaff(["products", "settings"], req);
  if (error) return error;

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image size must be between 1 byte and 6 MB." },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const sig = validateImageMagicBytes(bytes);
    if (!sig.valid || !sig.ext) {
      return NextResponse.json(
        {
          error:
            "Invalid image file signature. Only authentic JPG, PNG, WebP, or AVIF images are allowed.",
        },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const safeBase =
      file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || "bag";

    const filename = `${safeBase}-${Date.now()}-${Math.floor(
      1000 + Math.random() * 9000
    )}${sig.ext}`;

    const fullPath = path.join(uploadDir, filename);
    fs.writeFileSync(fullPath, bytes);

    return NextResponse.json({
      url: `/uploads/products/${filename}`,
      filename,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}

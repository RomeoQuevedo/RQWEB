import { promises as fs } from "node:fs";
import path from "node:path";
import { uploadsDir } from "@/lib/server/dataStore";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

/** Serves product photos uploaded in the admin panel (stored in DATA_DIR/uploads). */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!type || !/^[A-Za-z0-9._-]+$/.test(file)) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(path.join(uploadsDir(), file));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        // Upload names are unique, so the file never changes
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

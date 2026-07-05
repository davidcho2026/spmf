import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import { nanoid } from "nanoid";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length) {
      return NextResponse.json({ error: "파일이 없습니다." }, { status: 400 });
    }

    const saved: { name: string; url: string }[] = [];

    for (const file of files) {
      const ext = file.name.split(".").pop() ?? "";
      const safeName = `${nanoid()}.${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      const filePath = path.join(process.cwd(), "public/uploads", safeName);
      await writeFile(filePath, buffer);
      saved.push({ name: file.name, url: `/uploads/${safeName}` });
    }

    return NextResponse.json({ files: saved });
  } catch (e) {
    console.error("[upload POST]", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

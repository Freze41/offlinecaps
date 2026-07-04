import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { videoProjects } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const projects = await db
      .select()
      .from(videoProjects)
      .orderBy(desc(videoProjects.createdAt));
    return NextResponse.json(projects);
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, originalFileName, originalFileSize, duration } = body;

    const [project] = await db
      .insert(videoProjects)
      .values({
        name: name || originalFileName,
        originalFileName,
        originalFileSize,
        duration: duration || null,
        status: "pending",
      })
      .returning();

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("Failed to create project:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}

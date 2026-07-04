import { pgTable, text, timestamp, integer, real, serial, jsonb } from "drizzle-orm/pg-core";

export const videoProjects = pgTable("video_projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  originalFileName: text("original_file_name").notNull(),
  originalFileSize: integer("original_file_size").notNull(),
  duration: real("duration"),
  cuts: jsonb("cuts").$type<{ start: number; end: number; label: string }[]>().default([]),
  aiSuggestions: jsonb("ai_suggestions").$type<{ start: number; end: number; reason: string }[]>().default([]),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type VideoProject = typeof videoProjects.$inferSelect;
export type NewVideoProject = typeof videoProjects.$inferInsert;


import { db } from "./db";
import { captures, type InsertCapture, type Capture } from "@shared/schema";

export interface IStorage {
  getCaptures(): Promise<Capture[]>;
  createCapture(capture: InsertCapture): Promise<Capture>;
}

export class DatabaseStorage implements IStorage {
  async getCaptures(): Promise<Capture[]> {
    return await db.select().from(captures).orderBy(captures.createdAt);
  }

  async createCapture(insertCapture: InsertCapture): Promise<Capture> {
    const [capture] = await db.insert(captures).values(insertCapture).returning();
    return capture;
  }
}

export const storage = new DatabaseStorage();

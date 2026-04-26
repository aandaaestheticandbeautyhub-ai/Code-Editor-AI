import type { Request, Response, NextFunction } from "express";
import { getAuth, clerkClient } from "@clerk/express";
import { upsertUser } from "../lib/db";

export interface AuthedRequest extends Request {
  clerkUserId?: string;
}

export async function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Sign in required" });
    return;
  }
  req.clerkUserId = userId;
  try {
    const user = await clerkClient.users.getUser(userId);
    const email = user.primaryEmailAddress?.emailAddress ?? null;
    const name =
      [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
      user.username ||
      null;
    await upsertUser(userId, email, name);
  } catch (err) {
    req.log?.warn({ err }, "Failed to upsert user");
  }
  next();
}

const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "Azan";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Pak17350";

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const header = req.header("authorization") ?? "";
  if (!header.startsWith("Basic ")) {
    res
      .status(401)
      .set("WWW-Authenticate", 'Basic realm="admin"')
      .json({ error: "Admin auth required" });
    return;
  }
  try {
    const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
    const idx = decoded.indexOf(":");
    const user = decoded.slice(0, idx);
    const pass = decoded.slice(idx + 1);
    if (user === ADMIN_USERNAME && pass === ADMIN_PASSWORD) {
      next();
      return;
    }
  } catch {
    // fall through
  }
  res.status(401).json({ error: "Invalid admin credentials" });
}

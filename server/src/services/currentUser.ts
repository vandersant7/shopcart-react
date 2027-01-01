import type { Request } from "express";
import type { PrismaClient, Role } from "../generated/prisma/client.js";
import { hashSessionToken, SESSION_COOKIE_NAME } from "./sessionToken.js";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export function toPublicUser(user: PublicUser): PublicUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function currentUser(
  prisma: PrismaClient,
  req: Request,
): Promise<PublicUser | null> {
  const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: { user: true },
  });
  if (!session) return null;

  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.session.delete({ where: { id: session.id } });
    return null;
  }

  return toPublicUser(session.user);
}

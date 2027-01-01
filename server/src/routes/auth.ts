import { Router, type Request, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import type { Env } from "../env.js";
import type { PrismaClient, Role } from "../generated/prisma/client.js";
import { ApiError } from "../middleware/errors.js";
import { requireClientHeader } from "../middleware/requireClientHeader.js";
import { hashPassword, verifyPassword } from "../services/passwordHasher.js";
import {
  generateSessionToken,
  hashSessionToken,
  SESSION_COOKIE_NAME,
} from "../services/sessionToken.js";
import {
  fieldErrors,
  loginSchema,
  registerSchema,
} from "../validation/auth.js";

const DUMMY_PASSWORD_HASH =
  "$argon2id$v=19$m=65536,t=3,p=4$gz/A5IxJuZU8Jmuc5rPw3g$j+n5zAao2Oq1bRV4uQBrDedDOV+GYXSJCPf+bY1ltKM";

export interface AuthDependencies {
  env: Env;
  prisma: PrismaClient;
}

interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

function toPublicUser(user: PublicUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function sessionCookieOptions(env: Env) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: env.COOKIE_SECURE,
    path: "/",
    maxAge: env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  };
}

async function startSession(
  deps: AuthDependencies,
  req: Request,
  res: Response,
  userId: string,
): Promise<void> {
  const previousToken = req.cookies?.[SESSION_COOKIE_NAME] as
    string | undefined;
  if (previousToken) {
    await deps.prisma.session.deleteMany({
      where: { tokenHash: hashSessionToken(previousToken) },
    });
  }

  const token = generateSessionToken();
  const expiresAt = new Date(
    Date.now() + deps.env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );
  await deps.prisma.session.create({
    data: {
      userId,
      tokenHash: hashSessionToken(token),
      expiresAt,
    },
  });
  res.cookie(SESSION_COOKIE_NAME, token, sessionCookieOptions(deps.env));
}

async function currentUser(
  deps: AuthDependencies,
  req: Request,
): Promise<PublicUser | null> {
  const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  if (!token) return null;

  const session = await deps.prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: { user: true },
  });
  if (!session) return null;

  if (session.expiresAt.getTime() <= Date.now()) {
    await deps.prisma.session.delete({ where: { id: session.id } });
    return null;
  }

  return toPublicUser(session.user);
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export function createAuthRouter(deps: AuthDependencies): Router {
  const router = Router();

  const authRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(
        new ApiError(
          429,
          "too_many_attempts",
          "Muitas tentativas. Aguarde alguns minutos e tente novamente.",
        ),
      );
    },
  });

  router.post(
    "/auth/register",
    requireClientHeader,
    authRateLimit,
    async (req, res, next) => {
      try {
        const parsed = registerSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new ApiError(
            422,
            "validation_error",
            "Confira os dados informados.",
            fieldErrors(parsed.error),
          );
        }

        const { name, email, password } = parsed.data;
        const existing = await deps.prisma.user.findUnique({
          where: { email },
        });
        if (existing) {
          throw new ApiError(
            409,
            "email_already_registered",
            "Este e-mail já está cadastrado.",
            { email: "Este e-mail já está cadastrado." },
          );
        }

        let user: PublicUser;
        try {
          user = await deps.prisma.user.create({
            data: {
              name,
              email,
              passwordHash: await hashPassword(password),
              role: "customer",
            },
          });
        } catch (error) {
          if (isUniqueConstraintError(error)) {
            throw new ApiError(
              409,
              "email_already_registered",
              "Este e-mail já está cadastrado.",
              { email: "Este e-mail já está cadastrado." },
            );
          }
          throw error;
        }

        await startSession(deps, req, res, user.id);
        res.status(201).json({ user: toPublicUser(user) });
      } catch (error) {
        next(error);
      }
    },
  );

  router.post(
    "/auth/login",
    requireClientHeader,
    authRateLimit,
    async (req, res, next) => {
      try {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new ApiError(
            422,
            "validation_error",
            "Confira os dados informados.",
            fieldErrors(parsed.error),
          );
        }

        const { email, password } = parsed.data;
        const user = await deps.prisma.user.findUnique({
          where: { email },
        });
        const passwordMatches = await verifyPassword(
          user?.passwordHash ?? DUMMY_PASSWORD_HASH,
          password,
        );
        if (!user || !passwordMatches) {
          throw new ApiError(
            401,
            "invalid_credentials",
            "E-mail ou senha inválidos.",
          );
        }

        await startSession(deps, req, res, user.id);
        res.json({ user: toPublicUser(user) });
      } catch (error) {
        next(error);
      }
    },
  );

  router.post("/auth/logout", requireClientHeader, async (req, res, next) => {
    try {
      const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
      if (token) {
        await deps.prisma.session.deleteMany({
          where: { tokenHash: hashSessionToken(token) },
        });
      }
      res.clearCookie(SESSION_COOKIE_NAME, {
        ...sessionCookieOptions(deps.env),
        maxAge: undefined,
      });
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  router.get("/auth/me", async (req, res, next) => {
    try {
      const user = await currentUser(deps, req);
      if (!user) {
        throw new ApiError(401, "unauthenticated", "Sessão não encontrada.");
      }
      res.json({ user });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

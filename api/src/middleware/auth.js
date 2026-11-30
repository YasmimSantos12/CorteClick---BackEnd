import jwt from "jsonwebtoken";
import { getEnv } from "../config/env.js";
import { httpError } from "../lib/http-error.js";

export function requireAuth(req, res, next) {
  const authorization = req.get("authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return next(httpError(401, "Token de autenticação ausente ou inválido."));
  }

  try {
    const payload = jwt.verify(authorization.slice(7), getEnv("JWT_SECRET"));
    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      return next(httpError(401, "Token de autenticação ausente ou inválido."));
    }
    req.user = { id: Number(payload.sub) };
    return next();
  } catch {
    return next(httpError(401, "Token de autenticação ausente ou inválido."));
  }
}

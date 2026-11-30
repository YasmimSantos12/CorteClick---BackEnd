import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getEnv } from "../config/env.js";
import { httpError } from "../lib/http-error.js";
import { prisma } from "../lib/prisma.js";

const publicUser = ({ id, name, email, phone, role, createdAt }) => ({
  id, name, email, phone, role, createdAt
});

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

export async function register(req, res) {
  const { name, email, password, phone, role } = req.body;
  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      password: await bcrypt.hash(password, 12),
      phone,
      role
    }
  });
  return res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw httpError(401, "E-mail ou senha inválidos.");
  }

  const token = jwt.sign({}, getEnv("JWT_SECRET"), {
    subject: String(user.id),
    expiresIn: getEnv("JWT_EXPIRES_IN", "1d")
  });
  return res.status(200).json({ token, user: publicUser(user) });
}

export async function forgotPassword(req, res) {
  const user = await prisma.user.findUnique({
    where: { email: req.body.email.toLowerCase() }
  });

  if (!user) {
    return res.status(200).json({
      message: "Se o e-mail estiver cadastrado, um token de recuperação será gerado."
    });
  }

  const token = randomBytes(32).toString("hex");
  const minutes = Number(getEnv("RESET_TOKEN_TTL_MINUTES", "30"));
  if (!Number.isInteger(minutes) || minutes < 1) {
    throw new Error("RESET_TOKEN_TTL_MINUTES deve ser um inteiro positivo.");
  }

  await prisma.passwordResetToken.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + minutes * 60_000)
    },
    update: {
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + minutes * 60_000)
    }
  });

  return res.status(200).json({
    message: "Token de recuperação gerado. Ele expira em " + minutes + " minutos.",
    recoveryToken: token
  });
}

export async function resetPassword(req, res) {
  const { token, password } = req.body;
  const reset = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(token) }
  });

  if (!reset || reset.expiresAt <= new Date()) {
    if (reset) {
      await prisma.passwordResetToken.delete({ where: { id: reset.id } });
    }
    throw httpError(400, "Token de recuperação inválido ou expirado.");
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: reset.userId },
      data: { password: await bcrypt.hash(password, 12) }
    }),
    prisma.passwordResetToken.delete({ where: { id: reset.id } })
  ]);
  return res.status(200).json({ message: "Senha redefinida com sucesso." });
}

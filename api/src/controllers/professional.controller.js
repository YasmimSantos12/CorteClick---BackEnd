import { prisma } from "../lib/prisma.js";
import { httpError } from "../lib/http-error.js";

const include = { user: { select: { id: true, name: true, email: true, phone: true, role: true } } };
const serialize = (professional) => ({
  ...professional,
  availableDays: JSON.parse(professional.availableDays)
});

async function ensureProfessionalUser(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true }
  });
  if (!user || user.role !== "PROFESSIONAL") {
    throw httpError(400, "O usuário informado deve existir e ter o perfil PROFESSIONAL.");
  }
}

export async function list(req, res) {
  const professionals = await prisma.professional.findMany({
    include,
    orderBy: { id: "asc" }
  });
  return res.status(200).json(professionals.map(serialize));
}

export async function get(req, res) {
  const professional = await prisma.professional.findUnique({
    where: { id: req.params.id },
    include
  });
  if (!professional) return res.status(404).json({ message: "Profissional não encontrado." });
  return res.status(200).json(serialize(professional));
}

export async function create(req, res) {
  const { availableDays, ...data } = req.body;
  await ensureProfessionalUser(data.userId);
  const professional = await prisma.professional.create({
    data: { ...data, availableDays: JSON.stringify(availableDays) },
    include
  });
  return res.status(201).json(serialize(professional));
}

export async function update(req, res) {
  const { availableDays, ...data } = req.body;
  await ensureProfessionalUser(data.userId);
  const professional = await prisma.professional.update({
    where: { id: req.params.id },
    data: { ...data, availableDays: JSON.stringify(availableDays) },
    include
  });
  return res.status(200).json(serialize(professional));
}

export async function remove(req, res) {
  await prisma.professional.delete({ where: { id: req.params.id } });
  return res.status(204).end();
}

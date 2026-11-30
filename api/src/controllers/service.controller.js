import { prisma } from "../lib/prisma.js";

const include = {
  professional: {
    select: { id: true, specialty: true, user: { select: { id: true, name: true } } }
  }
};

export async function list(req, res) {
  const services = await prisma.service.findMany({
    include,
    orderBy: { id: "asc" }
  });
  return res.status(200).json(services);
}

export async function get(req, res) {
  const service = await prisma.service.findUnique({
    where: { id: req.params.id },
    include
  });
  if (!service) return res.status(404).json({ message: "Serviço não encontrado." });
  return res.status(200).json(service);
}

export async function create(req, res) {
  const service = await prisma.service.create({ data: req.body, include });
  return res.status(201).json(service);
}

export async function update(req, res) {
  const service = await prisma.service.update({
    where: { id: req.params.id },
    data: req.body,
    include
  });
  return res.status(200).json(service);
}

export async function remove(req, res) {
  await prisma.service.delete({ where: { id: req.params.id } });
  return res.status(204).end();
}

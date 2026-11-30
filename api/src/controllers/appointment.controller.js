import { prisma } from "../lib/prisma.js";
import { httpError } from "../lib/http-error.js";

const include = {
  client: { select: { id: true, name: true, email: true } },
  professional: { select: { id: true, specialty: true } },
  service: { select: { id: true, name: true, price: true, duration: true } }
};

async function ensureServiceBelongsToProfessional({ professionalId, serviceId }) {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    select: { professionalId: true }
  });
  if (!service || service.professionalId !== professionalId) {
    throw httpError(400, "O serviço informado não pertence ao profissional selecionado.");
  }
}

export async function list(req, res) {
  const appointments = await prisma.appointment.findMany({
    include,
    orderBy: { appointmentDate: "asc" }
  });
  return res.status(200).json(appointments);
}

export async function get(req, res) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: req.params.id },
    include
  });
  if (!appointment) return res.status(404).json({ message: "Agendamento não encontrado." });
  return res.status(200).json(appointment);
}

export async function create(req, res) {
  await ensureServiceBelongsToProfessional(req.body);
  const appointment = await prisma.appointment.create({ data: req.body, include });
  return res.status(201).json(appointment);
}

export async function update(req, res) {
  await ensureServiceBelongsToProfessional(req.body);
  const appointment = await prisma.appointment.update({
    where: { id: req.params.id },
    data: req.body,
    include
  });
  return res.status(200).json(appointment);
}

export async function remove(req, res) {
  await prisma.appointment.delete({ where: { id: req.params.id } });
  return res.status(204).end();
}

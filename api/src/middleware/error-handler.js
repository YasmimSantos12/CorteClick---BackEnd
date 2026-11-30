export function notFound(req, res, next) {
  const error = new Error(`Rota não encontrada: ${req.method} ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.name === "ZodError") {
    return res.status(400).json({
      message: "Dados inválidos.",
      errors: error.issues.map(({ path, message }) => ({ field: path.join("."), message }))
    });
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON inválido." });
  }

  if (error.code === "P2002") {
    return res.status(409).json({ message: "Já existe um registro com esses dados." });
  }

  if (error.code === "P2003") {
    return res.status(400).json({ message: "Uma referência informada não existe." });
  }

  if (error.code === "P2025") {
    return res.status(404).json({ message: "Registro não encontrado." });
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({
    message: status === 500 ? "Erro interno do servidor." : error.message
  });
}

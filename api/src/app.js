import express from "express";
import appointmentRoutes from "./routes/appointment.routes.js";
import authRoutes from "./routes/auth.routes.js";
import professionalRoutes from "./routes/professional.routes.js";
import serviceRoutes from "./routes/service.routes.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";

const app = express();
app.use(express.json());
app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));
app.use("/auth", authRoutes);
app.use("/professionals", professionalRoutes);
app.use("/services", serviceRoutes);
app.use("/appointments", appointmentRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;

import { Router } from "express";
import * as controller from "../controllers/appointment.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/common.js";
import { appointmentBody } from "../schemas/appointment.js";

const router = Router();
router.use(requireAuth);
router.get("/", controller.list);
router.post("/", validate({ body: appointmentBody }), controller.create);
router.get("/:id", validate({ params: idParams }), controller.get);
router.put("/:id", validate({ params: idParams, body: appointmentBody }), controller.update);
router.delete("/:id", validate({ params: idParams }), controller.remove);

export default router;

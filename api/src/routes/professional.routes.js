import { Router } from "express";
import * as controller from "../controllers/professional.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/common.js";
import { professionalBody } from "../schemas/professional.js";

const router = Router();
router.use(requireAuth);
router.get("/", controller.list);
router.post("/", validate({ body: professionalBody }), controller.create);
router.get("/:id", validate({ params: idParams }), controller.get);
router.put("/:id", validate({ params: idParams, body: professionalBody }), controller.update);
router.delete("/:id", validate({ params: idParams }), controller.remove);

export default router;

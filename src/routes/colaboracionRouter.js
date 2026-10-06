import express from "express"
import { ColaboracionController } from "../controllers/colaboracionController.js"
import { ColaboracionSchema } from "../dtos/colaboracionDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


const colaboracionController = new ColaboracionController()
const router = express.Router()

router.route('/')
    .post(validadorBody(ColaboracionSchema),colaboracionController.crear)
    .get(colaboracionController.obtenerTodos)

export default router

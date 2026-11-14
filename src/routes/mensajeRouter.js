import express from "express"
import { MensajeController } from "../controllers/mensajeController.js"
import { MensajeSchema } from "../dtos/mensajeDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


const mensajeController = new MensajeController()
const router = express.Router()

router.route('/')
    .post(validadorBody(MensajeSchema), mensajeController.crear)
    .get(mensajeController.obtenerTodos)

export default router

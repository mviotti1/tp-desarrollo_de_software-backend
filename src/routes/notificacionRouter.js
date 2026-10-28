import express from "express"
import { NotificacionController } from "../controllers/notificacionController.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { notificacionSchema } from "../dtos/notificacionDto.js"
import { cambiarEstadoNotificacionSchema } from "../dtos/cambiarEstadoNotificacionDto.js"

const notificacionController = new NotificacionController()
const router = express.Router()

router.route('/')
    .post(validadorBody(notificacionSchema),notificacionController.crear)

router.route('/:id')
    .patch(validadorBody(cambiarEstadoNotificacionSchema),notificacionController.cambiarEstado)

export default router

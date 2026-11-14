import express from "express"
import { MensajeController } from "../controllers/mensajeController.js"
import { MensajeSchema } from "../dtos/mensajeDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { autenticar } from "../middlewares/autenticar.js"
import { autorizar } from "../middlewares/autorizar.js"
import { ROL_COLECTIVO } from "../domain/usuario.js"


const mensajeController = new MensajeController()
const router = express.Router()

/*
los mensajes los manda el colectivo que busca colaboradoras. el listado lo pueden pedir los
dos roles, pero cada uno ve solo los suyos
*/
router.route('/')
    .post(autenticar, autorizar(ROL_COLECTIVO), validadorBody(MensajeSchema), mensajeController.crear)
    .get(autenticar, mensajeController.obtenerTodos)

export default router

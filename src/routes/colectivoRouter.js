import express from "express"
//aca iria los import del colectivo controller, service y repo
import { ColectivoController } from "../controllers/colectivoController.js" 
import { ColectivoSchema, ColectivoUpdateSchema } from "../dtos/colectivoDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { autenticar } from "../middlewares/autenticar.js"
import { autorizar } from "../middlewares/autorizar.js"
import { ROL_COLECTIVO } from "../domain/usuario.js"


const colectivoController = new ColectivoController() 
const router = express.Router()

router.route('/')
    .post(validadorBody(ColectivoSchema),colectivoController.crear)
    .get(colectivoController.obtenerTodos)

/*
editar es de a uno y es lo propio: pide token de colectivo y el service chequea que el :id sea
el del token. el nombre no se puede cambiar, el DTO de update lo omite
*/
router.route('/:id')
    .put(autenticar, autorizar(ROL_COLECTIVO), validadorBody(ColectivoUpdateSchema), colectivoController.modificar)

export default router
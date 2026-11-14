import express from "express"
//aca iria los import del colectivo controller, service y repo
import { ColectivoController } from "../controllers/colectivoController.js" 
import { ColectivoSchema } from "../dtos/colectivoDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { NotificacionController } from "../controllers/notificacionController.js"
import { marcarLeidaSchema } from "../dtos/marcarLeidaDto.js"


const colectivoController = new ColectivoController() 
const notificacionController = new NotificacionController()
const router = express.Router()

router.route('/')
    .post(validadorBody(ColectivoSchema),colectivoController.crear)
    .get(colectivoController.obtenerTodos)

//las notificaciones de un colectivo, delegadas al controller de notificacion
router.route('/:id/notificaciones')
    .get(notificacionController.obtenerPorColectivo)

router.route('/:id/notificaciones/:id_notificacion')
    .patch(validadorBody(marcarLeidaSchema), notificacionController.marcarLeidaDeColectivo)

    
export default router
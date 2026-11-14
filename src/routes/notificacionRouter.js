import express from "express"
import { NotificacionController } from "../controllers/notificacionController.js"
import { marcarLeidaSchema } from "../dtos/marcarLeidaDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { autenticar } from "../middlewares/autenticar.js"


const notificacionController = new NotificacionController()
const router = express.Router()

/*
antes el dueño iba en la URL (/colaboradoras/:cuentaGit/notificaciones y
/colectivos/:id/notificaciones). ahora sale del token, asi que es una sola ruta para los dos
roles: nadie puede pedir ni marcar como leidas las de otro
*/
router.route('/')
    .get(autenticar, notificacionController.obtenerTodos)

router.route('/:id_notificacion')
    .patch(autenticar, validadorBody(marcarLeidaSchema), notificacionController.marcarLeida)

export default router

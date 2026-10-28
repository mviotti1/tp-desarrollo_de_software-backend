import express from "express"
//aca iria los import del colab controller, service y repo
import { ColaboradoraController } from "../controllers/colaboradoraController.js" 
import { colaboradoraSchema } from "../dtos/colaboradoraDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
//el repositorio de colaboraciones ya es compartido, asi que basta con instanciar el controller
import { ColaboracionController } from "../controllers/colaboracionController.js"
import { NotificacionController } from "../controllers/notificacionController.js"


const colaboradoraController = new ColaboradoraController()
const colaboracionController = new ColaboracionController()
const notificacionController = new NotificacionController()
const router = express.Router()

router.route('/')
    .post(validadorBody(colaboradoraSchema),colaboradoraController.crear)
    .get(colaboradoraController.obtenerTodos)

//las colaboraciones de una colaboradora, delegadas al controller de colaboracion
router.route('/:cuentaGit/colaboraciones')
    .get(colaboracionController.obtenerPorColaboradora)

//las notificaciones de una colaboradora, delegadas al controller de notificacion
router.route('/:cuentaGit/notificaciones')
    .get(notificacionController.obtenerPorColaboradora)

export default router
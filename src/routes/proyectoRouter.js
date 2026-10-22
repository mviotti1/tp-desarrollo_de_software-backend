import express from "express"
//aca iria los import del proyecto controller, service y repo
import { ProyectoController } from "../controllers/proyectoController.js"
//el repositorio de colaboraciones ya es compartido, asi que basta con instanciar el controller
import { ColaboracionController } from "../controllers/colaboracionController.js"
import { PerfilController } from "../controllers/perfilController.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { PerfilSchema } from "../dtos/perfilDto.js"


const proyectoController = new ProyectoController()
const colaboracionController = new ColaboracionController()
const perfilController = new PerfilController()
const router = express.Router()

router.route('/')
    .get(proyectoController.obtenerTodos)

//las colaboraciones de un proyecto, delegadas al controller de colaboracion
router.route('/:id/colaboraciones')
    .get(colaboracionController.obtenerPorProyecto)

router.route('/:id_proyecto/perfiles')
    .get(perfilController.obtenerTodos)
    .post(validadorBody(PerfilSchema), perfilController.crear)

router.route('/:id_proyecto/perfiles/:id_perfil')
    .patch(perfilController.modificar)
    .delete(perfilController.eliminar)

export default router
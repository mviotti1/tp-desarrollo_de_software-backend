import express from "express"
//aca iria los import del proyecto controller, service y repo
import { ProyectoController } from "../controllers/proyectoController.js"
import { ColaboracionController } from "../controllers/colaboracionController.js"


const proyectoController = new ProyectoController()
const colaboracionController = new ColaboracionController()
const router = express.Router()

router.route('/')
    .get(proyectoController.obtenerTodos)

//las colaboraciones de un proyecto, delegadas al controller de colaboracion
router.route('/:id/colaboraciones')
    .get(colaboracionController.obtenerPorProyecto)

/*
los perfiles no se crean aca: se crean sueltos con POST /perfiles y despues se asocian.
asociar es idempotente ($addToSet), por eso PUT y no POST
*/
router.route('/:id_proyecto/perfiles')
    .get(proyectoController.obtenerPerfiles)

router.route('/:id_proyecto/perfiles/:id_perfil')
    .put(proyectoController.asociarPerfil)
    .delete(proyectoController.desasociarPerfil)

export default router

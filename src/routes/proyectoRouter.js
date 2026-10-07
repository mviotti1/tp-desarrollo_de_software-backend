import express from "express"
//aca iria los import del proyecto controller, service y repo
import { ProyectoController } from "../controllers/proyectoController.js"
//el repositorio de colaboraciones ya es compartido, asi que basta con instanciar el controller
import { ColaboracionController } from "../controllers/colaboracionController.js"


const proyectoController = new ProyectoController()
const colaboracionController = new ColaboracionController()
const router = express.Router()

router.route('/')
    .get(proyectoController.obtenerTodos)

//las colaboraciones de un proyecto, delegadas al controller de colaboracion
router.route('/:id/colaboraciones')
    .get(colaboracionController.obtenerPorProyecto)

export default router
import express from "express"
//aca iria los import del proyecto controller, service y repo
import { ProyectoController } from "../controllers/proyectoController.js"
import { ProyectoSchema } from "../dtos/proyectoDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
//se reusa la misma instancia del colaboracionRouter para compartir el repositorio
import { colaboracionController } from "./colaboracionRouter.js"


const proyectoController = new ProyectoController() 
const router = express.Router()

router.route('/')
    .post(validadorBody(ProyectoSchema),proyectoController.crear)

router.route('/')
    .get(proyectoController.obtenerTodos)

//las colaboraciones de un proyecto, delegadas al controller de colaboracion
router.route('/:id/colaboraciones')
    .get(colaboracionController.obtenerPorProyecto)

export default router
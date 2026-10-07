import express from "express"
//aca iria los import del colectivo controller, service y repo
import { ColectivoController } from "../controllers/colectivoController.js" 
import { ColectivoSchema } from "../dtos/colectivoDto.js"
import { finalizarProyectoSchema } from "../dtos/finalizarProyectoDto.js"
import { ProyectoSchema } from "../dtos/proyectoDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


const colectivoController = new ColectivoController() 
const router = express.Router()

router.route('/')
    .post(validadorBody(ColectivoSchema),colectivoController.crear)
    .get(colectivoController.obtenerTodos)

router.route('/:id/proyectos')
    .post(validadorBody(ProyectoSchema), colectivoController.crearProyecto)

router.route('/:id/proyectos/:id_proyecto')
    .patch(validadorBody(finalizarProyectoSchema), colectivoController.cambiarEstadoProyecto)

router.route('/:id/colaboraciones/:idProyecto')
    .get(colectivoController.obtenerColaboraciones)

    
export default router
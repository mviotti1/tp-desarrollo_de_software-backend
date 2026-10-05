import express from "express"
import { ColaboracionController } from "../controllers/colaboracionController.js"
import { ColaboracionSchema } from "../dtos/colaboracionDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


//se exporta para que el proyectoRouter use esta misma instancia en su ruta anidada
export const colaboracionController = new ColaboracionController()
const router = express.Router()

router.route('/')
    .post(validadorBody(ColaboracionSchema),colaboracionController.crear)

router.route('/')
    .get(colaboracionController.obtenerTodos)

router.route('/proyecto/:id')
    .get(colaboracionController.obtenerPorProyecto)

//historial de la colaboradora: los proyectos en los que participa o participo
router.route('/colaboradora/:cuentaGit')
    .get(colaboracionController.obtenerPorColaboradora)

export default router

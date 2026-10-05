import express from "express"
//aca iria los import del proyecto controller, service y repo
import { ProyectoController } from "../controllers/proyectoController.js" 
import { ProyectoSchema } from "../dtos/proyectoDto.js"
import { ColaboradoraSchema } from "../dtos/colaboradoraDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


const proyectoController = new ProyectoController() 
const router = express.Router()

router.route('/')
    .post(validadorBody(ProyectoSchema),proyectoController.crear)

router.route('/')
    .get(proyectoController.obtenerTodos)

router.route('/colaboraciones/:id')
    .post(/*validadorBody(ColaboradoraSchema),*/proyectoController.establecerColaboracion)//por ahora solo se recibe cuentaGit de la colaboradora

export default router
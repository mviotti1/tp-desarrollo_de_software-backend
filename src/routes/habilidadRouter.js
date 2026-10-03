import express from "express"
//aca iria los import del proyecto controller, service y repo
import { HabilidadController } from "../controllers/habilidadController.js" 
import { habilidadSchema } from "../dtos/habilidadDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


const habilidadController = new HabilidadController() 
const router = express.Router()

router.route('/')
    .post(validadorBody(habilidadSchema),habilidadController.crear)

router.route('/')
    .get(habilidadController.obtenerTodos)

export default router
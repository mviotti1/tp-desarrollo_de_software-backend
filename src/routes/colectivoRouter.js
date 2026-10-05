import express from "express"
//aca iria los import del colectivo controller, service y repo
import { ColectivoController } from "../controllers/colectivoController.js" 
import { ColectivoSchema } from "../dtos/colectivoDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


const colectivoController = new ColectivoController() 
const router = express.Router()

router.route('/')
    .post(validadorBody(ColectivoSchema),colectivoController.crear)

router.route('/')
    .get(colectivoController.obtenerTodos)
    
export default router
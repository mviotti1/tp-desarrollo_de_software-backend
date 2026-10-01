import express from "express"
//aca iria los import del colectivo controller, service y repo
import { ColectivoController } from "../controllers/colectivoController.js" 
import { colectivoSchema } from "../dtos/colectivoDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


const colectivoController = new ColectivoController() 
const router = express.Router()

router.route('/')
    .post(validadorBody(colectivoSchema),colectivoController.create)

    (req,res,next)

export default router
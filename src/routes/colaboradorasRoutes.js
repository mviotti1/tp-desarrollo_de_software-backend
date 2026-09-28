import express from "express"
//aca iria los import del colab controller, service y repo
import { ColaboradoraController } from "../controllers/colaboradoraController.js" 
import { colaboradoraSchema } from "../dtos/crearColaboradoraDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


const colaboradoraController = new ColaboradoraController() 
const router = express.Router()

router.route('/')
    .post(validadorBody(colaboradoraSchema),colaboradoraController.create)

export default router
import express from "express"
//aca iria los import del colab controller, service y repo
import { ColaboradoraController } from "../controllers/colaboradoraController.js" 
import { colaboradoraSchema } from "../dtos/colaboradoraDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { autenticar } from "../middlewares/autenticar.js"


const colaboradoraController = new ColaboradoraController()
const router = express.Router()

/*
el registro es publico. el listado pide token porque lo que devuelve depende de quien
pregunta: los datos de contacto salen solo en las colaboradoras que ya acepto
*/
router.route('/')
    .post(validadorBody(colaboradoraSchema),colaboradoraController.crear)
    .get(autenticar, colaboradoraController.obtenerTodos)

export default router
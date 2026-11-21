import express from "express"
//aca iria los import del colab controller, service y repo
import { ColaboradoraController } from "../controllers/colaboradoraController.js" 
import { colaboradoraSchema, colaboradoraUpdateSchema } from "../dtos/colaboradoraDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { autenticar } from "../middlewares/autenticar.js"
import { autorizar } from "../middlewares/autorizar.js"
import { ROL_COLABORADORA } from "../domain/usuario.js"


const colaboradoraController = new ColaboradoraController()
const router = express.Router()

/*
el registro es publico. el listado pide token porque lo que devuelve depende de quien
pregunta: los datos de contacto salen solo en las colaboradoras que ya acepto
*/
router.route('/')
    .post(validadorBody(colaboradoraSchema),colaboradoraController.crear)
    .get(autenticar, colaboradoraController.obtenerTodos)

/*
editar es lo propio: pide token de colaboradora y el service chequea que el :id sea el del
token. la cuentaGit no se puede cambiar, el DTO de update la omite
*/
router.route('/:id')
    .put(autenticar, autorizar(ROL_COLABORADORA), validadorBody(colaboradoraUpdateSchema), colaboradoraController.modificar)

export default router
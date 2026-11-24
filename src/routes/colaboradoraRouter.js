import express from "express"
//aca iria los import del colab controller, service y repo
import { ColaboradoraController } from "../controllers/colaboradoraController.js" 
import { colaboradoraSchema, colaboradoraUpdateSchema } from "../dtos/colaboradoraDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { autenticar } from "../middlewares/autenticar.js"
import { autorizar } from "../middlewares/autorizar.js"
import { ROL_COLABORADORA, ROL_COLECTIVO } from "../domain/usuario.js"


const colaboradoraController = new ColaboradoraController()
const router = express.Router()

/*
?compatibles=true pregunta "cuales encajan con los perfiles que estoy buscando": eso solo
tiene sentido para un colectivo. va despues de autenticar, que ya dejo req.usuario; sin el
parametro el listado sigue abierto a los dos roles
*/
export const soloColectivosSiPideCompatibles = (req, res, next) =>
    req.query.compatibles === "true"
        ? autorizar(ROL_COLECTIVO)(req, res, next)
        : next()

/*
el registro es publico. el listado pide token porque lo que devuelve depende de quien
pregunta: los datos de contacto salen solo en las colaboradoras que ya acepto
*/
router.route('/')
    .post(validadorBody(colaboradoraSchema),colaboradoraController.crear)
    .get(autenticar, soloColectivosSiPideCompatibles, colaboradoraController.obtenerTodos)

/*
el detalle pide token por lo mismo que el listado: los datos de contacto dependen de quien
pregunta. lo pueden pedir los dos roles, igual que el listado.
editar es lo propio: pide token de colaboradora y el service chequea que el :id sea el del
token. la cuentaGit no se puede cambiar, el DTO de update la omite
*/
router.route('/:id')
    .get(autenticar, colaboradoraController.obtenerPorId)
    .put(autenticar, autorizar(ROL_COLABORADORA), validadorBody(colaboradoraUpdateSchema), colaboradoraController.modificar)

export default router
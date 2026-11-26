import express from "express"
import { PerfilController } from "../controllers/perfilController.js"
import { PerfilSchema } from "../dtos/perfilDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { autenticar } from "../middlewares/autenticar.js"
import { autorizar } from "../middlewares/autorizar.js"
import { ROL_COLECTIVO } from "../domain/usuario.js"


const perfilController = new PerfilController()
const router = express.Router()

/*
los perfiles se crean sueltos y despues se asocian a un proyecto con PUT /proyectos/:id_proyecto/perfiles/:id_perfil.
los pide un colectivo para sus proyectos, asi que el alta y la edicion son de ese rol. el
listado queda publico: una colaboradora necesita ver los perfiles para postularse
*/
router.route('/')
    .post(autenticar, autorizar(ROL_COLECTIVO), validadorBody(PerfilSchema), perfilController.crear)
    .get(perfilController.obtenerTodos)

router.route('/:id_perfil')
    .patch(autenticar, autorizar(ROL_COLECTIVO), validadorBody(PerfilSchema), perfilController.modificar)
    .delete(autenticar, autorizar(ROL_COLECTIVO), perfilController.eliminar)

export default router

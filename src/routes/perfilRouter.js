import express from "express"
import { PerfilController } from "../controllers/perfilController.js"
import { PerfilSchema } from "../dtos/perfilDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


const perfilController = new PerfilController()
const router = express.Router()

//los perfiles se crean sueltos y despues se asocian a un proyecto con PUT /proyectos/:id_proyecto/perfiles/:id_perfil
router.route('/')
    .post(validadorBody(PerfilSchema), perfilController.crear)
    .get(perfilController.obtenerTodos)

router.route('/:id_perfil')
    .patch(validadorBody(PerfilSchema), perfilController.modificar)
    .delete(perfilController.eliminar)

export default router

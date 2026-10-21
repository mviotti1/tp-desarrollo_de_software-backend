import express from "express"
import { PerfilController } from "../controllers/perfilController.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { PerfilSchema } from "../dtos/perfilDto.js"


const perfilController = new PerfilController()
const router = express.Router()

router.route('/')
    .get(perfilController.obtenerTodos)
    .post(validadorBody(PerfilSchema). perfilController.crear)

export default router
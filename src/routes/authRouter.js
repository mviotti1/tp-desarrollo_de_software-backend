import express from "express"
import { AuthController } from "../controllers/authController.js"
import { LoginSchema } from "../dtos/loginDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"


const authController = new AuthController()
const router = express.Router()

//el login es la unica ruta donde se entra sin token: es la que lo reparte
router.route('/')
    .post(validadorBody(LoginSchema), authController.login)

export default router

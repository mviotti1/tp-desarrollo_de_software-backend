import express from "express"
import { PostulacionController } from "../controllers/postulacionController.js"
import { autenticar } from "../middlewares/autenticar.js"
import { autorizar } from "../middlewares/autorizar.js"
import { ROL_COLECTIVO } from "../domain/usuario.js"

const postulacionController = new PostulacionController()
const router = express.Router()

/*
las postulaciones se crean y se revisan bajo /proyectos/:id/perfiles/:id/postulaciones. aca
va lo que es del colectivo del token, como /notificaciones: cuantas pendientes tiene cada
perfil de sus proyectos, para la bandeja, sin un pedido por perfil
*/
router.route('/pendientes')
    .get(autenticar, autorizar(ROL_COLECTIVO), postulacionController.contarPendientes)

export default router

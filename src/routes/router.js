import express from "express"
import authRouter from "./authRouter.js"
import colectivoRouter from "./colectivoRouter.js"
import colaboradoraRouter from "./colaboradoraRouter.js"
import proyectoRouter from "./proyectoRouter.js"
import perfilRouter from "./perfilRouter.js"
import habilidadRouter from "./habilidadRouter.js"
import colaboracionRouter from "./colaboracionRouter.js"
import mensajeRouter from "./mensajeRouter.js"
import notificacionRouter from "./notificacionRouter.js"
import ubicacionRouter from "./ubicacionRouter.js"
import postulacionRouter from "./postulacionRouter.js"

/*
recibe getController y se lo pasa a los routers ya convertidos a factory, que se invocan para
obtener su router. los que todavia instancian su controller al importarse se montan tal cual.
el prefijo de cada uno se sigue escribiendo aca, en los dos casos
*/
export default function router(getController) {
    const router = express.Router()

    //el login reparte el token con el que se entra al resto
    router.use('/login', authRouter)

    router.use('/colectivos', colectivoRouter(getController))
    router.use('/colaboradoras', colaboradoraRouter)
    router.use('/proyectos', proyectoRouter)
    router.use('/perfiles', perfilRouter)
    router.use('/habilidades', habilidadRouter)
    router.use('/colaboraciones', colaboracionRouter)
    router.use('/mensajes', mensajeRouter)
    //las notificaciones son las de quien pregunta: el dueño sale del token y no de la ruta
    router.use('/notificaciones', notificacionRouter)
    router.use('/ubicaciones', ubicacionRouter)
    //la bandeja de pendientes del colectivo del token
    router.use('/postulaciones', postulacionRouter)

    return router
}

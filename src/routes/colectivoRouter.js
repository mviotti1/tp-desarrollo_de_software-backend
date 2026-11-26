import express from "express"
import { ColectivoController } from "../controllers/colectivoController.js"
import { PostulacionController } from "../controllers/postulacionController.js"
import { ColectivoSchema, ColectivoUpdateSchema } from "../dtos/colectivoDto.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { autenticar } from "../middlewares/autenticar.js"
import { autorizar } from "../middlewares/autorizar.js"
import { ROL_COLECTIVO } from "../domain/usuario.js"

/*
el router es una funcion y no un router ya armado: el controller se pide por clase adentro de
cada handler, en tiempo de request. antes se hacia un new ColectivoController() al importar el
modulo, que construia el service y el repositorio de verdad y no dejaba meter un mock.
el prefijo /colectivos sigue estando en router.js, como siempre
*/
export default function colectivoRouter(getController) {
    const router = express.Router()

    router.route('/')
        .post(validadorBody(ColectivoSchema),
            (req, res, next) => getController(ColectivoController).crear(req, res, next))
        .get((req, res, next) => getController(ColectivoController).obtenerTodos(req, res, next))

    /*
    el detalle es publico, igual que el listado: un colectivo no tiene datos privados y el nombre
    de la organizacion se muestra en paginas que ve cualquiera, como el detalle de un proyecto.
    editar es de a uno y es lo propio: pide token de colectivo y el service chequea que el :id sea
    el del token. el nombre no se puede cambiar, el DTO de update lo omite
    */
    router.route('/:id')
        .get((req, res, next) => getController(ColectivoController).obtenerPorId(req, res, next))
        .put(autenticar, autorizar(ROL_COLECTIVO), validadorBody(ColectivoUpdateSchema),
            (req, res, next) => getController(ColectivoController).modificar(req, res, next))

    //los proyectos de un colectivo son publicos, igual que el listado de proyectos
    router.route('/:id/proyectos')
        .get((req, res, next) => getController(ColectivoController).obtenerProyectos(req, res, next))

    /*
    las postulaciones de todos los proyectos del colectivo (la bandeja pide ?estado=pendiente).
    son privadas: el controller corta con 403 si el :id no es el del token
    */
    router.route('/:id/postulaciones')
        .get(autenticar, autorizar(ROL_COLECTIVO),
            (req, res, next) => getController(PostulacionController).obtenerDeColectivo(req, res, next))

    return router
}

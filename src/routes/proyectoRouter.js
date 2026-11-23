import express from "express"
//aca iria los import del proyecto controller, service y repo
import { ProyectoController } from "../controllers/proyectoController.js"
import { ColectivoController } from "../controllers/colectivoController.js"
import { ColaboracionController } from "../controllers/colaboracionController.js"
import { LogroController } from "../controllers/logroController.js"
import { validadorBody } from "../middlewares/validadorBody.js"
import { LogroSchema, LogroUpdateSchema } from "../dtos/logroDto.js"
import { PostulacionController } from "../controllers/postulacionController.js"
import { PostulacionSchema, CambiarEstadoPostulacion } from "../dtos/postulacionDto.js"
import { ProyectoSchema } from "../dtos/proyectoDto.js"
import { finalizarProyectoSchema } from "../dtos/finalizarProyectoDto.js"
import { autenticar } from "../middlewares/autenticar.js"
import { autorizar } from "../middlewares/autorizar.js"
import { ROL_COLECTIVO, ROL_COLABORADORA } from "../domain/usuario.js"


const proyectoController = new ProyectoController()
const colectivoController = new ColectivoController()
const colaboracionController = new ColaboracionController()
const logroController = new LogroController()
const postulacionController= new PostulacionController()
const router = express.Router()

/*
el listado es publico, pero ?compatibles=true pregunta "cuales encajan con mis habilidades":
eso necesita token y solo tiene sentido para una colaboradora. se encadena a mano para pedir
autenticacion nada mas que en ese caso, sin partir la ruta en dos
*/
const soloColaboradorasSiPideCompatibles = (req, res, next) => {
    if(req.query.compatibles !== "true"){
        return next()
    }
    return autenticar(req, res, error =>
        error ? next(error) : autorizar(ROL_COLABORADORA)(req, res, next))
}

/*
el alta y el cierre de un proyecto los maneja colectivoController, que es el que ya sabia
hacerlo cuando la ruta era /colectivos/:id/proyectos. lo que cambia es de donde sale el
dueño: antes del path, ahora del token. ser dueño del proyecto en particular lo valida
proyectoService.validarDuenio, porque eso no se puede saber mirando solo el rol
*/
router.route('/')
    .get(soloColaboradorasSiPideCompatibles, proyectoController.obtenerTodos)
    .post(autenticar, autorizar(ROL_COLECTIVO), validadorBody(ProyectoSchema), colectivoController.crearProyecto)

/*
el detalle es publico, igual que el listado: un proyecto se puede ver sin estar logueado.
el cierre manual del proyecto es de su colectivo
*/
router.route('/:id_proyecto')
    .get(proyectoController.obtenerPorId)
    .patch(autenticar, autorizar(ROL_COLECTIVO), validadorBody(finalizarProyectoSchema), colectivoController.cambiarEstadoProyecto)

//las colaboraciones de un proyecto, delegadas al controller de colaboracion
router.route('/:id/colaboraciones')
    .get(colaboracionController.obtenerPorProyecto)

/*
los perfiles no se crean aca: se crean sueltos con POST /perfiles y despues se asocian.
asociar es idempotente ($addToSet), por eso PUT y no POST
*/
router.route('/:id_proyecto/perfiles')
    .get(proyectoController.obtenerPerfiles)

router.route('/:id_proyecto/perfiles/:id_perfil')
    .put(autenticar, autorizar(ROL_COLECTIVO), proyectoController.asociarPerfil)
    .delete(autenticar, autorizar(ROL_COLECTIVO), proyectoController.desasociarPerfil)

/*
se postula una colaboradora, y las revisa el colectivo: son dos roles distintos sobre la
misma ruta. que sea el colectivo DE ESTE proyecto lo valida postulacionService
*/
router.route('/:id_proyecto/perfiles/:id_perfil/postulaciones')
    .get(autenticar, autorizar(ROL_COLECTIVO), postulacionController.obtenerTodos)
    .post(autenticar, autorizar(ROL_COLABORADORA), validadorBody(PostulacionSchema), postulacionController.crear)

router.route('/:id_proyecto/perfiles/:id_perfil/postulaciones/:id_postulacion')
    .patch(autenticar, autorizar(ROL_COLECTIVO), validadorBody(CambiarEstadoPostulacion), postulacionController.cambiarEstado)

//el avance del proyecto se ve publico, pero lo carga su colectivo
router.route('/:id_proyecto/logros')
    .post(autenticar, autorizar(ROL_COLECTIVO), validadorBody(LogroSchema), logroController.crear)
    .get(logroController.obtenerPorProyecto)

router.route('/:id_proyecto/logros/:id_logro')
    .patch(autenticar, autorizar(ROL_COLECTIVO), validadorBody(LogroUpdateSchema), logroController.actualizar)
    .delete(autenticar, autorizar(ROL_COLECTIVO), logroController.eliminar)

export default router

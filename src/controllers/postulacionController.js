import { PostulacionService } from "../services/postulacionService.js";
import { leerPaginacion } from "./paginacion.js";
import { BadRequestError, ForbiddenError } from "../errors/AppError.js";

const ESTADOS = ["pendiente", "aceptada", "rechazada", "cancelada"]


export class PostulacionController {
    constructor({
        postulacionService = new PostulacionService() 
    } = {}) {
        this.postulacionService = postulacionService;
    }
    
    crear = (req,res,next) => {
        return this.postulacionService.crear(req.usuario.cuentaGit, req.params.id_proyecto, req.params.id_perfil, req.body)
            .then(postulacionCreada =>
                res.status(201).json({ status: "success", data: postulacionCreada })
            )
    }

    /*
    GET /colectivos/:id/postulaciones[?estado=]: las postulaciones son privadas, asi que el :id
    tiene que ser el del token (403 si no, sin ir a la base). estado es opcional y tiene que
    ser uno de los que existen (400 si no)
    */
    obtenerDeColectivo = (req,res,next) => {
        if(String(req.params.id) !== String(req.usuario.id)){
            return Promise.reject(new ForbiddenError(`El colectivo ${req.usuario.id} no puede ver las postulaciones de ${req.params.id}`))
        }
        const { estado } = req.query
        if(estado !== undefined && !ESTADOS.includes(estado)){
            return Promise.reject(new BadRequestError(`estado tiene que ser uno de: ${ESTADOS.join(", ")}`))
        }
        const { page, limit } = leerPaginacion(req.query)
        return this.postulacionService.obtenerDeColectivo(req.usuario.id, estado, page, limit)
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }

    obtenerTodos = (req,res,next) => {
        const { page, limit } = leerPaginacion(req.query)
        return this.postulacionService.obtenerTodos(req.usuario.id, req.params.id_proyecto, req.params.id_perfil, page, limit)
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }

    cambiarEstado = (req, res, next) => {
        return this.postulacionService.cambiarEstado(
            req.usuario.id, req.params.id_proyecto, req.params.id_perfil, req.params.id_postulacion, req.body
        )
            .then(respuesta=>
                res.status(200).json({ status: "success", data: respuesta })//uso respuesta por que puede devolver el rechazo o la colaboracion
            )
    }

}

import { PostulacionService } from "../services/postulacionService.js";
import { leerPaginacion } from "./paginacion.js";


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

    //la bandeja del colectivo del token: pendientes por perfil, en un solo pedido
    contarPendientes = (req,res,next) => {
        return this.postulacionService.contarPendientesDeColectivo(req.usuario.id)
            .then(pendientes =>
                res.status(200).json({ status: "success", data: pendientes })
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

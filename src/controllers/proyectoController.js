import { ProyectoService } from "../services/proyectoService.js";
import { leerPaginacion } from "./paginacion.js";

export class ProyectoController {
    constructor({
        proyectoService = new ProyectoService()
    } = {}) {
        this.proyectoService = proyectoService;
    }

    /*
    el listado es publico. con ?compatibles=true pasa a ser "cuales encajan con mis
    habilidades", y ahi la cuenta sale del token: el cliente ya no la manda
    */
    obtenerTodos = (req,res,next) => {
        const filtros = {
            cuentaGit: req.query.compatibles === "true" ? req.usuario.cuentaGit : undefined,
            abiertos: req.query.abiertos === "true",
            q: req.query.q,
        }
        const { page, limit } = leerPaginacion(req.query)
        return this.proyectoService.obtenerTodos(filtros, page, limit)
            .then(resultado =>
                res.status(200).json({ status: "success", ...resultado })
            )
    }

    obtenerPorId = (req,res,next) => {
        return this.proyectoService.obtenerPorId(req.params.id_proyecto)
            .then(proyecto =>
                res.status(200).json({ status: "success", data: proyecto })
            )
    }

    obtenerPerfiles = (req,res,next) => {
        return this.proyectoService.obtenerPerfilesDTO(req.params.id_proyecto)
            .then(perfiles =>
                res.status(200).json({ status: "success", data: perfiles })
            )
    }

    asociarPerfil = (req,res,next) => {
        return this.proyectoService.asociarPerfil(req.usuario.id, req.params.id_proyecto, req.params.id_perfil)
            .then(proyecto =>
                res.status(200).json({ status: "success", data: proyecto })
            )
    }

    desasociarPerfil = (req,res,next) => {
        return this.proyectoService.desasociarPerfil(req.usuario.id, req.params.id_proyecto, req.params.id_perfil)
            .then(proyecto =>
                res.status(200).json({ status: "success", data: proyecto })
            )
    }
}

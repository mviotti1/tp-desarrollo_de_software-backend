import { ProyectoService } from "../services/proyectoService.js";

export class ProyectoController {
    constructor({
        proyectoService = new ProyectoService()
    } = {}) {
        this.proyectoService = proyectoService;
    }

    obtenerTodos = (req,res,next) => {
        //desp hagamos lo de paginacion en todos
        return this.proyectoService.obtenerTodos(req.query.cuentaGit)
            .then(proyectos =>
                res.status(200).json({ status: "success", data: proyectos })
            )
    }

    obtenerPerfiles = (req,res,next) => {
        return this.proyectoService.obtenerPerfilesDTO(req.params.id_proyecto)
            .then(perfiles =>
                res.status(200).json({ status: "success", data: perfiles })
            )
    }

    asociarPerfil = (req,res,next) => {
        return this.proyectoService.asociarPerfil(req.params.id_proyecto, req.params.id_perfil)
            .then(proyecto =>
                res.status(200).json({ status: "success", data: proyecto })
            )
    }

    desasociarPerfil = (req,res,next) => {
        return this.proyectoService.desasociarPerfil(req.params.id_proyecto, req.params.id_perfil)
            .then(proyecto =>
                res.status(200).json({ status: "success", data: proyecto })
            )
    }
}

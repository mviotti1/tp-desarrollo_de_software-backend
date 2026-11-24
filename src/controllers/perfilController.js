import { PerfilService } from "../services/perfilService.js";


export class PerfilController {
    constructor({
        perfilService = new PerfilService() 
    } = {}) {
        this.perfilService = perfilService;
    }
    crear = (req,res,next) => {
        return this.perfilService.crear(req.body, req.usuario.id)
            .then(perfilCreado =>
                res.status(201).json({ status: "success", data: perfilCreado })
            )
    }

    obtenerTodos = (req,res,next) => {
        return this.perfilService.obtenerTodos()
            .then(perfiles =>
                res.status(200).json({ status: "success", data: perfiles })
            )
    }

    modificar = (req,res,next) => {
        return this.perfilService.modificar(req.usuario.id, req.params.id_perfil, req.body)
            .then(modificado =>
                res.status(200).json({ status: "success", data: modificado })
            )
    }

    eliminar = (req,res,next) => {
        return this.perfilService.eliminar(req.usuario.id, req.params.id_perfil)
            .then(eliminado =>
                res.status(200).json({ status: "success", data: eliminado })
            )
    }
}
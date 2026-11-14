import { ColaboracionService } from "../services/colaboracionService.js";
import { PostulacionService } from "../services/postulacionService.js";


export class ColaboracionController {
    constructor({
        colaboracionService = new ColaboracionService(),
        postulacionService = new PostulacionService()
    } = {}) {
        this.colaboracionService = colaboracionService;
        this.postulacionService = postulacionService;
    }

    /*
    desanotar: la baja de la colaboracion y la liberacion del cupo son de dos entidades
    distintas, y el encadenado va aca porque colaboracionService no puede llamar a
    postulacionService (postulacionService ya lo importa a el para crear la colaboracion
    al aceptar, y dependerlo de vuelta serian dos constructores llamandose sin parar)
    */
    eliminar = (req,res,next) => {
        return this.colaboracionService.eliminar(req.params.id)
            .then(colaboracion =>
                this.postulacionService.cancelarAceptada(colaboracion)
                    .then(() => res.status(200).json({
                        status: "success",
                        data: this.colaboracionService.toDTO(colaboracion),
                    }))
            )
    }
    obtenerTodos = (req,res,next) => {
        return this.colaboracionService.obtenerTodos()
            .then(colaboraciones =>
                res.status(200).json({ status: "success", data: colaboraciones })
            )
    }

    obtenerPorProyecto = (req,res,next) => {
        return this.colaboracionService.obtenerPorProyecto(req.params.id)
            .then(colaboraciones =>
                res.status(200).json({ status: "success", data: colaboraciones })
            )
    }

    obtenerPorColaboradora = (req,res,next) => {
        return this.colaboracionService.obtenerPorColaboradora(req.params.cuentaGit)
            .then(colaboraciones =>
                res.status(200).json({ status: "success", data: colaboraciones })
            )
    }
}

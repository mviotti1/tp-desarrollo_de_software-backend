import { ColaboracionService } from "../services/colaboracionService.js";
import { PostulacionService } from "../services/postulacionService.js";
import { ROL_COLECTIVO } from "../domain/usuario.js";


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
    al aceptar, y dependerlo de vuelta serian dos constructores llamandose sin parar).
    quien desanota sale del token: colaboracionService valida que sea parte
    */
    eliminar = (req,res,next) => {
        return this.colaboracionService.eliminar(req.usuario, req.params.id)
            .then(colaboracion =>
                this.postulacionService.cancelarAceptada(colaboracion)
                    .then(() => res.status(200).json({
                        status: "success",
                        //quien desanota es ella misma o el colectivo: ya saben quien era
                        data: this.colaboracionService.toDTO(colaboracion),
                    }))
            )
    }

    //cada uno ve las suyas: la colaboradora sus colaboraciones y el colectivo las de sus proyectos
    obtenerTodos = (req,res,next) => {
        const colaboraciones = req.usuario.rol === ROL_COLECTIVO
            ? this.colaboracionService.obtenerPorColectivo(req.usuario.id)
            : this.colaboracionService.obtenerPorColaboradora(req.usuario.cuentaGit)

        return colaboraciones
            .then(colaboraciones =>
                res.status(200).json({ status: "success", data: colaboraciones })
            )
    }

    //la vista publica del proyecto: las anonimas figuran sin decir quien las hizo
    obtenerPorProyecto = (req,res,next) => {
        return this.colaboracionService.obtenerPorProyecto(req.params.id)
            .then(colaboraciones =>
                res.status(200).json({ status: "success", data: colaboraciones })
            )
    }
}

import { PostulacionModel } from "../schemas/postulacionSchema.js";
import { paginar } from "./paginacion.js";

export class PostulacionRepository {
    constructor() {
        this.model = PostulacionModel
    }

    guardar(postulacion){
        return this.model.create({
            id_perfil: postulacion.id_perfil,
            habilidades: postulacion.habilidades,
            cuentaGit: postulacion.cuentaGit,
            estado: postulacion.estado,
            id_proyecto: postulacion.id_proyecto,
            anonima: postulacion.anonima,
        })
    }

    obtenerTodos(filtro = {}){
        return this.model.find({ ...filtro, eliminado: false });
    }

    //la version paginada va al lado: a obtenerTodos lo siguen usando las validaciones
    //internas, que necesitan el conjunto completo
    obtenerTodosPaginado(filtro, page, limit){
        return paginar(this.model, { ...filtro, eliminado: false }, page, limit);
    }

    actualizarEstado(id, nuevoEstado){
        return this.model.findByIdAndUpdate(id, {estado: nuevoEstado}, {new: true, runValidators: true});
    }

    /*
    cuantas pendientes hay por cada (proyecto, perfil) de esos proyectos, contadas por mongo en
    una sola consulta: [{ _id: { proyecto, perfil }, cantidad }]
    */
    contarPendientesPorPerfil(idsProyecto){
        return this.model.aggregate([
            { $match: { id_proyecto: { $in: idsProyecto }, estado: 'pendiente', eliminado: false } },
            { $group: { _id: { proyecto: '$id_proyecto', perfil: '$id_perfil' }, cantidad: { $sum: 1 } } },
        ])
    }

    contarAceptadas(idProyecto, idPerfil){
        return this.model.countDocuments({
            id_proyecto: idProyecto,
            id_perfil: idPerfil,
            estado: 'aceptada',
            eliminado: false
        })
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }
}

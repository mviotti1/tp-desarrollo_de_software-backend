import { PostulacionModel } from "../schemas/postulacionSchema.js";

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
        })
    }

    obtenerTodos(filtro = {}){
        return this.model.find({ ...filtro, eliminado: false });
    }

    actualizarEstado(id, nuevoEstado){
        return this.model.findByIdAndUpdate(id, {estado: nuevoEstado}, {new: true, runValidators: true});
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

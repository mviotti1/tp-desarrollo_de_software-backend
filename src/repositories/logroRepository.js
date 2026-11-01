import { LogroModel } from "../schemas/logroSchema.js"

export class LogroRepository {
    constructor() {
        this.model = LogroModel
    }

    guardar(logro) {
        return this.model.create({
            id_proyecto: logro.id_proyecto,
            porcentajeConcrecion: logro.porcentajeConcrecion,
            hitos: logro.hitos,
            enlaceSistema: logro.enlaceSistema,
            enlaceCodigoFuente: logro.enlaceCodigoFuente,
            fecha: logro.fecha,
        })
    }

    obtenerPorProyecto(idProyecto){
        return this.model.find({id_proyecto: idProyecto, eliminado: false});
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    actualizar(id, datos){
        return this.model.findByIdAndUpdate(id, datos, {new: true, runValidators: true});
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }
}

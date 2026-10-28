import { NotificacionModel } from "../schemas/notificacionSchema.js"

export class NotificacionRepository {
    constructor() {
        this.model = NotificacionModel
    }

    guardar(notificacion) {
        return this.model.create({
            emisor: notificacion.emisor,
            receptor: notificacion.receptor,
            mensaje: notificacion.mensaje,
        })
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    obtenerPorReceptor(idReceptor){
        return this.model.find({'receptor.id': idReceptor, eliminado: false});
    }

    actualizarEstado(id, estado){
        return this.model.findByIdAndUpdate(id, {estado: estado}, {new: true, runValidators: true});
    }
}

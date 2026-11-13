import { NotificacionModel } from "../schemas/notificacionSchema.js"
import { paginar } from "./paginacion.js"

export class NotificacionRepository {
    constructor() {
        this.model = NotificacionModel
    }

    guardar(notificacion) {
        return this.model.create({
            contenido: notificacion.contenido,
            leido: notificacion.leido,
        })
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    //el dueño tiene las referencias, asi que la pagina sale de filtrar por esos ids
    obtenerPorIdsPaginado(ids, page, limit){
        return paginar(this.model, {_id: {$in: ids}, eliminado: false}, page, limit);
    }

    marcarLeida(id){
        return this.model.findByIdAndUpdate(id, {leido: true}, {new: true, runValidators: true});
    }
}

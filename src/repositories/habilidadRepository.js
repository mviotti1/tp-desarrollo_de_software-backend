import { HabilidadModel } from "../schemas/habilidadSchema.js"

export class HabilidadRepository {
    constructor() {
        this.model = HabilidadModel
    }

    guardar(habilidad) {
        return this.model.create({
            titulo: habilidad.titulo,
            codigo: habilidad.codigo,
            descripcion: habilidad.descripcion,
        })
    }

    obtener(codigoHabilidad) {
        return this.model.findOne({codigo: codigoHabilidad, eliminado: false});
    }

    obtenerPorCodigos(codigos) {
        return this.model.find({codigo: {$in: codigos}, eliminado: false});
    }

    obtenerTodos(){
        return this.model.find({eliminado: false});
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }
}

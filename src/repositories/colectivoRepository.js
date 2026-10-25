import { ColectivoModel } from "../schemas/colectivoSchema.js"

export class ColectivoRepository {
    constructor() {
        this.model = ColectivoModel
    }

    guardar(colectivo) {
        return this.model.create({
            nombre: colectivo.nombre,
            descripcion: colectivo.descripcion,
            ubicacion: colectivo.ubicacion,
            tipo: colectivo.tipo,
        })
    }

    obtenerTodos(){
        return this.model.find({eliminado: false});
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }
}

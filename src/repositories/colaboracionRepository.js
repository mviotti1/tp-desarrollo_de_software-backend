import { ColaboracionModel } from "../schemas/colaboracionSchema.js"

export class ColaboracionRepository {
    constructor() {
        this.model = ColaboracionModel
    }

    guardar(colaboracion) {
        return this.model.create({
            id_proyecto: colaboracion.id_proyecto,
            id_colaboradora: colaboracion.id_colaboradora,
            anonima: colaboracion.anonima,
        })
    }

    obtenerTodos(){
        return this.model.find({eliminado: false});
    }

    obtenerPorProyecto(idProyecto){
        return this.model.find({id_proyecto: idProyecto, eliminado: false});
    }

    obtenerPorColaboradora(idColaboradora){
        return this.model.find({id_colaboradora: idColaboradora, eliminado: false});
    }

    obtener(idProyecto, idColaboradora){
        return this.model.findOne({id_proyecto: idProyecto, id_colaboradora: idColaboradora, eliminado: false});
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }
}

import { PerfilModel } from "../schemas/perfilSchema.js"

export class PerfilRepository {
    constructor() {
        this.model = PerfilModel
    }

    guardar(perfil) {
        return this.model.create({
            descripcion: perfil.descripcion,
            habilidadesRequeridas: perfil.habilidadesRequeridas,
            habilidadesOpcionales: perfil.habilidadesOpcionales,
            tipoCompromiso: perfil.tipoCompromiso,
            modalidadColaboracion: perfil.modalidadColaboracion,
            estadoPostulaciones: perfil.estadoPostulaciones,
            fechaFinPostulaciones: perfil.fechaFinPostulaciones,
            cantidadColaboradoras: perfil.cantidadColaboradoras,
            id_colectivo: perfil.id_colectivo,
        })//devuelve una promesa con el documento ya guardado, con su _id
    }

    obtenerTodos(){
        return this.model.find({eliminado: false});
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    //resuelve una lista de ids en una sola ida a la base, en vez de un findById por cada uno
    obtenerPorIds(ids){
        return this.model.find({_id: {$in: ids}, eliminado: false});
    }

    actualizarPerfil(id, nuevoPerfil){
        return this.model.findByIdAndUpdate(id, nuevoPerfil, {new: true, runValidators: true});
    }

    eliminar(id) {
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }

    obtenerCubiertosPorHabilidades(habilidades) {
        return this.model.find({$expr: {$setIsSubset: ["$habilidadesRequeridas", habilidades]}, eliminado: false});
    }
}

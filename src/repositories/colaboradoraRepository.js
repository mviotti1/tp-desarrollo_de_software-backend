import { ColaboradoraModel } from "../schemas/colaboradoraSchema.js"

export class ColaboradoraRepository {
    constructor() {
        this.model = ColaboradoraModel
    }

    guardar(colaboradora) {
        return this.model.create({
            nombreFantasia: colaboradora.nombreFantasia,
            cuentaGit: colaboradora.cuentaGit,
            nombre: colaboradora.nombre,
            apellido: colaboradora.apellido,
            habilidades: colaboradora.habilidades,
            pronombres: colaboradora.pronombres,
            presentacion: colaboradora.presentacion,
        })
    }

    obtenerTodos(){
        return this.model.find({eliminado: false});
    }

    obtenerPorId(id){
        return this.model.findById(id);
    }

    obtenerPorCuentaGit(cuentaGitColaboradora){
        return this.model.findOne({cuentaGit: cuentaGitColaboradora, eliminado: false});
    }

    eliminar(id){
        return this.model.findByIdAndUpdate(id, {eliminado: true}, {new: true});
    }
}

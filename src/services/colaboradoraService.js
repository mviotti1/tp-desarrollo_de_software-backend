import { Colaboradora } from "../domain/colaboradora.js"
import { ColaboradoraRepository } from "../repositories/colaboradoraRepository.js";

export class ColaboradoraService {
    constructor({
        colaboradoraRepository = new ColaboradoraRepository()
    } = {}) {
        this.colaboradoraRepository = colaboradoraRepository;
    }

    create(datosColaboradora) {
        this.validarDatosColaboradora(datosColaboradora)
        //capaz iria alguna validacion mas aca propia de la creacion
        const colaboradora = new Colaboradora(
            datosColaboradora.nombreFantasia,
            datosColaboradora.cuentaGit,
            datosColaboradora.nombre,
            datosColaboradora.apellido,
            datosColaboradora.habilidades,
            datosColaboradora.pronombres,
            datosColaboradora.presentacion
        )
        return this.colaboradoraRepository.guardar(colaboradora)
    }

    validarDatosColaboradora(/*datosColab*/) {
        /* ACA IRIAN VALIDACIONES xd*/

    }
}
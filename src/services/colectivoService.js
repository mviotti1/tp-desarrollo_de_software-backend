import { Colectivo } from "../domain/colectivo.js"
import { ColectivoRepository } from "../repositories/colectivoRepository.js";

export class ColectivoService {
    constructor({
        colectivoRepository = new ColectivoRepository()
    } = {}) {
        this.colectivoRepository = colectivoRepository;
    }

    create(datosColectivo) {
        this.validarDatosColectivo(datosColectivo)
        //capaz iria alguna validacion mas aca propia de la creacion
        const colectivo = new Colectivo(
            datosColectivo.nombre,
            datosColectivo.descripcion,
            datosColectivo.ubicacion,
            datosColectivo.tipo
        )
        return this.colectivoRepository.guardar(colectivo)
    }

    validarDatosColectivo(/*datosColectivo*/) {
        /* ACA IRIAN VALIDACIONES xd*/

    }
}
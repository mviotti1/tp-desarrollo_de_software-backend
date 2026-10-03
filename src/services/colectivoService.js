import { Colectivo } from "../domain/colectivo.js"
import { ColectivoRepository } from "../repositories/colectivoRepository.js";

export class ColectivoService {
    constructor({
        colectivoRepository = new ColectivoRepository()
    } = {}) {
        this.colectivoRepository = colectivoRepository;
    }

    crear(datosColectivo) {
        return this.validarColectivo(datosColectivo)
            .then(() => {
                const colectivo = new Colectivo(
                    datosColectivo.nombre,
                    datosColectivo.descripcion,
                    datosColectivo.ubicacion,
                    datosColectivo.tipo
                )
                return this.colectivoRepository.guardar(colectivo)
            })
    }

    validarColectivo(/*datosColectivo*/) {
        return Promise.resolve()
    }

    obtenerTodos(){
        return this.colectivoRepository.obtenerTodos()
    }
}
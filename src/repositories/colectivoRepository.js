//import { colectivo } from "../domain/colectivo.js"

export class ColectivoRepository {
    constructor() {
        this.colectivos = []
    }

    guardar(colectivo) {
        this.validarColectivo(colectivo)
        this.colectivos.push(colectivo)
        return colectivo;
    }

    validarColectivo(/*colectivo*/){

    }
}
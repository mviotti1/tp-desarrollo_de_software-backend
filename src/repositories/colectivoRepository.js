//import { colectivo } from "../domain/colectivo.js"

export class ColectivoRepository {
    constructor() {
        this.colectivos = []
    }

    guardar(colectivo) {
        this.validarColectivo(colectivo)
        return this.colectivos.push(colectivo)
    }

    validarColectivo(/*colectivo*/){

    }
}
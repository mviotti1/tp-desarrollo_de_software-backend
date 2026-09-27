//import { colectivo } from "../domain/colectivo.js"

export class ColaboradoraRepository {
    constructor() {
        this.colaboradora = []
    }

    guardar(colaboradora) {
        this.validarColaboradora(colaboradora)
        return this.colaboradora.push(colaboradora)
    }

    validarColaboradora(/*colab*/){

    }
}
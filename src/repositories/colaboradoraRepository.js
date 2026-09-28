//import { colectivo } from "../domain/colectivo.js"

export class ColaboradoraRepository {
    constructor() {
        this.colaboradora = []
    }

    guardar(colaboradora) {
        this.validarColaboradora(colaboradora)
        this.colaboradora.push(colaboradora)
        return colaboradora;
    }

    validarColaboradora(/*colab*/){

    }
}
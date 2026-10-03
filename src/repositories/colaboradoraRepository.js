
export class ColaboradoraRepository {
    constructor() {
        this.colaboradoras = []
    }

    guardar(colaboradora) {
        this.colaboradoras.push(colaboradora)
        return Promise.resolve(colaboradora);
    }

    obtenerTodos(){
        return Promise.resolve(this.colaboradoras);
    }
}
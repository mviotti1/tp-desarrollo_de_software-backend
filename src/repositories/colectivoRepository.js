
export class ColectivoRepository {
    constructor() {
        this.colectivos = []
    }

    guardar(colectivo) {
        this.colectivos.push(colectivo)
        return Promise.resolve(colectivo);
    }

    obtenerTodos(){
        return Promise.resolve(this.colectivos);
    }
}
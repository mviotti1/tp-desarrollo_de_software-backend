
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

    generarId(){
        return this.colectivos.length+1;
    }

    obtenerPorId(id){
        return Promise.resolve(this.colectivos.find(c=>c.idColectivo == id));
    }
}
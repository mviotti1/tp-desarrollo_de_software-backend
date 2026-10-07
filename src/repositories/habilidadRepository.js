export class HabilidadRepository {
    constructor() {
        this.habilidades = []
    }

    guardar(habilidad) {
        this.habilidades.push(habilidad)
        return Promise.resolve(habilidad);
    }
    
    obtener(codigoHabilidad) {
        return Promise.resolve(this.habilidades.find(habilidad => habilidad.codigo === codigoHabilidad));
    }

    obtenerPorCodigos(codigos) {
        return Promise.resolve(this.habilidades.filter(habilidad => codigos.includes(habilidad.codigo)));
    }

    obtenerTodos(){
        return Promise.resolve(this.habilidades);
    }
}

export const habilidadRepositoryCompartido = new HabilidadRepository()
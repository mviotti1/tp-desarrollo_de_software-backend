export class HabilidadRepository {
    constructor() {
        this.habilidades = []
    }

    guardar(habilidad) {
        this.habilidades.push(habilidad)
        return habilidad;
    }
    
    obtener(codigoHabilidad) {
        return this.habilidades.find(habilidad => habilidad.codigo === codigoHabilidad)
    }
}
export class ProyectoRepository {
    constructor() {
        this.proyectos = []
    }

    guardar(proyecto) {
        this.proyectos.push(proyecto)
        return proyecto;
    }
}
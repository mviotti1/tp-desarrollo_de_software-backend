export class ProyectoRepository {
    constructor() {
        this.proyectos = []
    }

    guardar(proyecto) {
        this.proyectos.push(proyecto)
        return Promise.resolve(proyecto);
    }

    obtenerTodos(){
        return Promise.resolve(this.proyectos);
    }
}
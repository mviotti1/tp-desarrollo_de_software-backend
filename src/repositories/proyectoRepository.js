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
    generarId(){
        return this.proyectos.length+1;
    }
    obtenerPorId(id){
        return Promise.resolve(this.proyectos.find(p=>p.id == id));
    }
}

export const proyectoRepositoryCompartido = new ProyectoRepository()
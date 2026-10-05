export class ProyectoRepository {
    constructor() {
        this.proyectos = []
        this.colaboradoras = []
    }

    guardar(proyecto) {
        this.proyectos.push(proyecto)
        return Promise.resolve(proyecto);
    }

    obtenerTodos(){
        return Promise.resolve(this.proyectos);
    }
    generarId(){
        return Promise.resolve(this.proyectos.length()+1);
    }
    obtenerPorId(id){
        return Promise.resolve(this.proyectos.find(p=>p.id == id))
    }
}
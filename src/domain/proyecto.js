export class Proyecto {
    id;
    titulo;
    descripcion;
    id_colectivo;
    finalizado;
    perfilesRequeridos = [];

    constructor(id, titulo, descripcion, id_colectivo, finalizado, perfilesRequeridos){
        this.id=id;
        this.titulo=titulo;
        this.descripcion=descripcion;
        this.id_colectivo=id_colectivo;
        this.finalizado = finalizado;
        this.perfilesRequeridos = perfilesRequeridos;
    }
}
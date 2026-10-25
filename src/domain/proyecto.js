export class Proyecto {
    titulo;
    descripcion;
    id_colectivo;
    finalizado;
    perfilesRequeridos = [];

    constructor(titulo, descripcion, id_colectivo, finalizado, perfilesRequeridos){
        this.titulo=titulo;
        this.descripcion=descripcion;
        this.id_colectivo=id_colectivo;
        this.finalizado = finalizado;
        this.perfilesRequeridos = perfilesRequeridos;
    }
}
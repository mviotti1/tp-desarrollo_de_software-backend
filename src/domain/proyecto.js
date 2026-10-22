export class Proyecto {
    titulo;
    descripcion;
    id;
    colectivo;
    finalizado;
    perfilesRequeridos;
    perfiles = [];

    constructor(titulo, descripcion, modalidadColaboracion, id, colectivo, finalizado, perfilesRequeridos){
        this.titulo=titulo;
        this.descripcion=descripcion;
        this.id=id;
        this.colectivo=colectivo;
        this.finalizado = finalizado;
        this.perfilesRequeridos = perfilesRequeridos;
    }
}
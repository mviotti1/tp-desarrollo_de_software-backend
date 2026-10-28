export class Proyecto {
    titulo;
    descripcion;
    id_colectivo;
    finalizado;
    perfilesRequeridos = [];
    porcentajeConcrecion;
    logros = [];
    enlaceSistema;
    enlaceCodigoFuente;

    constructor(titulo, descripcion, id_colectivo, finalizado, perfilesRequeridos, porcentajeConcrecion, logros, enlaceSistema, enlaceCodigoFuente){
        this.titulo=titulo;
        this.descripcion=descripcion;
        this.id_colectivo=id_colectivo;
        this.finalizado = finalizado;
        this.perfilesRequeridos = perfilesRequeridos || [];
        this.porcentajeConcrecion = porcentajeConcrecion;
        this.logros = logros || [];
        this.enlaceSistema = enlaceSistema;
        this.enlaceCodigoFuente = enlaceCodigoFuente;
    }
}
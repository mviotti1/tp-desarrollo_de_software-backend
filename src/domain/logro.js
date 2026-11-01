export class Logro {
    id_proyecto;
    porcentajeConcrecion;
    hitos;
    enlaceSistema;
    enlaceCodigoFuente;
    fecha;

    constructor(id_proyecto, porcentajeConcrecion, hitos, enlaceSistema, enlaceCodigoFuente, fecha = new Date()){
        this.id_proyecto = id_proyecto;
        this.porcentajeConcrecion = porcentajeConcrecion;
        this.hitos = hitos;
        this.enlaceSistema = enlaceSistema;
        this.enlaceCodigoFuente = enlaceCodigoFuente;
        this.fecha = fecha;
    }
}

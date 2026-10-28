export class Notificacion {
    emisor;
    receptor;
    mensaje;

    constructor(emisor, receptor, mensaje){
        this.emisor=emisor;
        this.receptor=receptor;
        this.mensaje=mensaje;
    }
}

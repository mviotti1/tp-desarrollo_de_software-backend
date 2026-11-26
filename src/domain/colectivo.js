
export class Colectivo {
    nombre;
    descripcion;
    ubicacion;//habria que ver bien igual pq se tendria que hacer con esto de la API, asi que dejo asi por ahora
    tipo; 
    notificaciones=[];//solo las referencias a sus avisos

    constructor(nombre, descripcion, ubicacion, tipo){
        this.nombre=nombre.trim();//trim le saca si tenia espacios al final
        this.descripcion=descripcion;
        this.ubicacion=ubicacion;
        this.tipo=tipo;
    }

}
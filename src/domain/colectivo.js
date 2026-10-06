
export class Colectivo {
    nombre;
    descripcion;
    ubicacion;//habria que ver bien igual pq se tendria que hacer con esto de la API, asi que dejo asi por ahora
    tipo; 
    idColectivo;
    /*Enunciado: por el momento los colectivos se clasificarán en fundaciones, asociaciones barriales, ONGs y asambleas, aunque esta clasificación podrá ser ampliada en el futuro.*/
    //asi que habri que ver que onda eso

    constructor(nombre, descripcion, ubicacion, tipo, idColectivo){
        this.nombre=nombre.trim();//trim le saca si tenia espacios al final
        this.descripcion=descripcion;
        this.ubicacion=ubicacion;
        this.tipo= tipo;
        this.idColectivo=idColectivo;
    }

}
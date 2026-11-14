/*
una notificacion es solo el aviso: quien la recibe es el dueño del array que la referencia
(ver colaboradoraSchema y colectivoSchema), asi que no guarda emisor ni receptor.
los tres textos los redacta el dominio para que esten todos en un mismo lugar
*/
export class Notificacion {
    contenido;
    leido;

    constructor(contenido){
        this.contenido=contenido;
        this.leido=false;//recien creada, nadie la leyo todavia
    }

    //el nombre del emisor llega por parametro: hoy siempre es el titulo de un proyecto,
    //pero el dia que una colaboradora pueda responder entra su cuentaGit sin tocar esto
    static deMensaje(nombreEmisor){
        return new Notificacion(`Nuevo mensaje de ${nombreEmisor}`)
    }

    static deProyectoCompatible(tituloProyecto){
        return new Notificacion(`Nuevo proyecto ${tituloProyecto} compatible con tus habilidades`)
    }

    static deColaboradoraCompatible(cuentaGit, nombrePerfil, tituloProyecto){
        return new Notificacion(`Nueva colaboradora ${cuentaGit} compatible con el perfil ${nombrePerfil} del proyecto ${tituloProyecto}`)
    }
}

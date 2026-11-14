export const ROL_COLECTIVO = "colectivo"
export const ROL_COLABORADORA = "colaboradora"
export const ROLES = [ROL_COLECTIVO, ROL_COLABORADORA]

/*
las credenciales viven aparte de la entidad que identifican: ni el colectivo ni la
colaboradora saben de contraseñas, y el rol dice en que coleccion esta el dueño
*/
export class Usuario {
    usuario;
    password;//el hash, nunca la contraseña en claro
    rol;
    id_duenio;

    constructor(usuario, password, rol, id_duenio){
        this.usuario=usuario.trim();
        this.password=password;
        this.rol=rol;
        this.id_duenio=id_duenio;
    }
}

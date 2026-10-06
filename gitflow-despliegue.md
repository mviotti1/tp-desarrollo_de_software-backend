## Git Flow

Nuestra versión estable y de producción se mantiene en `main`. Durante las primeras definiciones usamos `develop` para armar la estructura inicial. De aquí en adelante, cada funcionalidad se trabajara en una rama `feature/...`, con los cambios necesarios de frontend y backend (por ejemplo, `feature/registro-colectivo`). Al terminar, se integra en `develop` mediante un Pull Request; cuando la versión esté lista, `develop` se integra en `main`.

![Diagrama de Git Flow](gitflow-diagrama.svg)

## Despliegue


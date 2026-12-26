# Nexus Secretaría 2.3.1

Aplicación independiente para administrar una oficina en un computador. Funciona en el navegador sin conexión. Incorpora guías por sección y material ficticio de práctica.

[**Descargar Secretaría para compartir**](https://github.com/andresleonvabogado-blip/nexus-secretaria/releases/download/v2.3.1/Nexus-Secretaria-2.3.1-Para-Enviar.zip) · [Código completo](https://github.com/andresleonvabogado-blip/nexus-secretaria/releases/download/v2.3.1/Nexus-Secretaria-2.3.1-Codigo.zip)

![Panel de Secretaría con información ficticia de la demostración](Secretaria.png)

Esta revisión unifica la versión de la pantalla de inicio, la barra lateral y Mi oficina. En la pantalla de acceso, abre **Cómo cambiar de versión sin perder datos** para consultar la migración con archivos NXS.

## Compartir la aplicación

Reenvía el ZIP original de distribución. La otra persona debe pulsar **Extraer todo** y abrir **Nexus-Secretaria-2.3.1-Local.html** en Chrome o Edge desde una carpeta fija. Dentro del ZIP también hay un manual y una guía de inicio. No envíes tu frase secreta, copias NXS, documentos de clientes ni tu perfil del navegador. El HTML contiene el código, que puede ser consultado por la persona que lo recibe.

## Primeros pasos

1. Pulsa **Probar con datos ficticios**. La demostración es temporal y permite descargar archivos de práctica.
2. Abre **Excel y CSV**, importa una hoja y revisa las filas. Usa **Pasar a Word** para combinar datos. En **Cartas en lote** utiliza un campo como {{Nombre}} y verifica el primer documento antes de generar el lote.
3. Consulta la agenda, el tablero de pendientes, la correspondencia, los compromisos y los informes. Usa **Siguiente** en la franja superior o **Guía** en cada sección.
4. Sal de la práctica para empezar tu oficina. Escoge una frase exclusiva de 14 caracteres o más y guárdala en un lugar seguro. No hay recuperación de la frase.
5. En **Mi oficina**, configura la firma y la organización. Crea una copia cifrada NXS y guarda la frase por separado. No dependas únicamente de los datos del navegador.

Antes de cambiar de equipo o actualizar crea un respaldo desde la app anterior. En el destino, restaura la copia en Mi oficina siguiendo el resumen. Confirmar reemplaza los registros de destino. Las descargas de Word, Excel o PDF no están cifradas automáticamente. Revisa qué envías a otras personas.

## Desarrollo

Abre src/secretaria en tu editor. Con Python 3.12 ejecuta `python construir.py --verificar`. El resultado estará en salida. Si modificas la aplicación, ejecuta `python construir.py` para recalcular los hashes de los scripts. Las dependencias de ejecución ya vienen incluidas. Conserva los avisos de terceros.

Se incluye una prueba con Playwright y Chromium en pruebas/acceso.py para verificar con dos perfiles la creación de oficina, el bloqueo, la versión visible y la demostración independiente. Configura CHROMIUM si usas un navegador local personalizado. La comprobación se realizó en Linux con Chromium. No sustituye una prueba en tu equipo ni una auditoría de seguridad independiente.

## Trabajar desde la rama principal

El repositorio muestra las fuentes de la interfaz local. La plantilla `index.html` requiere compilación. Para usar la aplicación de inmediato, elige la descarga de la parte superior.

1. Descarga [**Nexus-Secretaria-2.3.1-Codigo.zip**](https://github.com/andresleonvabogado-blip/nexus-secretaria/releases/download/v2.3.1/Nexus-Secretaria-2.3.1-Codigo.zip) para obtener todas las dependencias, licencias y pruebas. Los archivos automáticos de GitHub con el nombre «Source code» corresponden al contenido de la rama en el momento de la etiqueta.
2. Si solo necesitas el proyecto completo de esa edición, extrae el ZIP de código y sigue las instrucciones de su README.
3. Si editaste los archivos de esta rama, coloca el ZIP de código sin extraer junto a `preparar_proyecto.py`. Con Python 3.12, ejecuta en la carpeta del repositorio las siguientes órdenes.

```sh
python preparar_proyecto.py
python proyecto/construir.py --verificar
```

La primera orden comprueba la huella del paquete y crea una carpeta nueva con las fuentes de la rama. La segunda valida que la compilación original coincide con la descarga publicada. Si editaste el código, omite `--verificar`. El HTML queda en `proyecto/salida`. Para repetir la preparación sin sobrescribir tu trabajo elige otra carpeta con `--destino`.

SHA-256 del ZIP de código

```text
db49f83f60be5152fd11da2bb42c4bbfe454e2a3c55f020a3c4e780b9e201488
```

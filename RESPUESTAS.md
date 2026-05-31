-- TUDAI --
-- Programación Web II – Actividad Obligatoria II --
-- Alumno: Luca Emmanuel Gomez --

1) Diseño básico de la API

    a) Propuesta de rutas para la API Sistema de Librería
     * GET:	/api/libros | Obtiene el listado completo de todos los libros disponibles.
     * GET:	/api/libros/:id	| Obtiene los datos detallados de un libro específico según su ID.
     * POST: /api/libros | Agrega un nuevo libro al catálogo con los datos enviados en el cuerpo de la petición.
     * PUT:	/api/libros/:id	 | Modifica de forma completa la información de un libro existente según su ID.
     * DELETE:	/api/libros/:id	| Elimina de forma permanente un registro de libro de la base de datos según su ID.

    b) Diferencia entre /libros y /libros/5
     * /libros: Hace referencia a la colección completa de recursos. Una petición GET a esta ruta solicita al servidor que devuelva un array con todos los registros de libros almacenados en la base de datos.
     * /libros/5: Utiliza un parámetro de ruta (:id). Hace referencia a un recurso único dentro de esa colección (específicamente, el libro cuyo identificador único en la base de datos es el número 5). El servidor buscará únicamente ese registro.

    c) Modelo de datos para un libro en la base de datos MySQL
    Para representar correctamente un libro en la tabla libros, propongo los siguientes campos:

     * id (INT, Clave primaria, Auto-incremental): Identificador único del registro.
     * titulo (VARCHAR): El nombre o título del libro (Obligatorio).
     * autor (VARCHAR): Nombre del escritor (Obligatorio).
     * precio (DECIMAL): El costo comercial del libro (Obligatorio, numérico con decimales).
     * stock (INT): Cantidad de ejemplares disponibles en el inventario (Por defecto 0).

2) Express y Middleware

    a) ¿Para qué sirve Express en una aplicación backend?

    Express es un framework minimalista y flexible para Node.js. Su función principal es facilitar la creación de servidores web y la gestión de rutas. En lugar de procesar peticiones HTTP de forma nativa analizando strings de URLs y cabeceras manualmente, lo cual requiere mucho código repetitivo, Express estructura la arquitectura de la aplicación permitiendo definir endpoints eficientes, procesar parámetros, gestionar peticiones/respuestas de manera limpia y acoplar funcionalidades mediante lógica intermedia.

    b) ¿Qué ventaja aporta Nodemon durante el desarrollo?

    Nodemon es una herramienta de desarrollo que actúa como un monitor para la aplicación. Su ventaja clave es que reinicia automáticamente el servidor de Node.js cada vez que detecta un cambio o guardado en el código fuente. Esto ahorra la tarea manual y repetitiva de tener que ir a la terminal, detener el proceso con Ctrl+C y volver a ejecutar npm start o node app.js, agilizando el flujo de desarrollo técnico.

    c) Explicación simple de qué es un Middleware

    Un middleware es un bloque de código o función intermedia que se ejecuta en el servidor después de que llega una petición (request) y antes de que se envíe una respuesta (response) al cliente. Funciona como una estación de inspección por la que pasa la petición: puede examinar los datos, transformarlos, validar si el usuario tiene permisos, registrar logs, o incluso cortar la comunicación y responder con un error si algo no está bien.

    d) 2 Middlewares útiles para este proyecto

     * express.json() (incorporado en Express): Es fundamental porque analiza, parsea, el cuerpo de las peticiones entrantes que traen datos en formato JSON, como en los métodos POST y PUT, y los coloca estructurados dentro del objeto req.body. Sin este middleware, el servidor no podría entender fácilmente los datos de los libros enviados por el cliente.

     * Middleware de registro de peticiones (ej. morgan): Un middleware que registre en la consola del servidor cada petición HTTP recibida (método, ruta, estado HTTP y tiempo de respuesta). Es muy útil en la etapa de desarrollo y depuración para verificar en tiempo real si los endpoints de la librería están siendo llamados de manera correcta.

3) Base de Datos y Seguridad

    a) ¿Por qué es importante validar datos antes de guardarlos?

    La validación garantiza la integridad, consistencia y seguridad del sistema. Si no se validan los datos, la base de datos podría corromperse con información contradictoria o incompleta, como libros sin precio, o stock negativo, lo que rompería la lógica del negocio. Además evita que la base de datos procese peticiones maliciosas o mal formadas que provoquen caídas imprevistas del backend.

    b) Controles básicos antes de insertar un libro en MySQL

     * Presencia y tipo: Comprobar que campos obligatorios (titulo, autor, precio) no vengan vacíos en null o string vacío.

     * Validación de tipo numérico: Validar que el campo precio sea un número real positivo (precio > 0) y que el stock sea un entero no negativo (stock >= 0).

     * Sanitización de strings: Asegurar que los textos no contengan caracteres extraños que puedan alterar las consultas SQL.

    c) ¿Qué podría pasar si una aplicación no maneja errores de base de datos?

    Si la conexión a la base de datos falla, por ejemplo: credenciales incorrectas, servidor apagado o timeout, y la aplicación no captura el error de forma controlada con try-catch o callbacks de error:

     1- Caída del servidor: La aplicación de Node.js lanzará una excepción no controlada uncaughtException y el proceso del backend se detendrá, dejando el servicio caído para todos los usuarios.

     2- Fuga de información: Si la app no se cae pero expone el error directamente en la respuesta HTTP, el cliente podría ver detalles técnicos sensibles como la estructura de la tabla, nombres de columnas o la IP del motor de base de datos.

    d) Riesgos de construir consultas SQL concatenando texto manualmente

    El riesgo técnico principal es sufrir una Inyección SQL. Al concatenar directamente strings del input del usuario en la estructura del query, un atacante malicioso podría enviar código SQL en lugar de datos normales, por ejemplo: escribir en el título del libro algo como '; DROP TABLE libros; --. Al ejecutarse, el motor de bases de datos interpretaría ese texto como comandos del sistema, permitiendo la destrucción de datos, robo de información o bypass de autenticaciones.

4) Análisis de Código Generado por IA

    a) Identificación de al menos 3 problemas o riesgos del código

     * Vulnerabilidad crítica de Inyección SQL: Se concatena directamente la variable titulo proveniente de req.body dentro de la cadena de la consulta SQL ("INSERT INTO ... '" + titulo + "'").

     * Falta absoluta de validación: El código asume que el cuerpo de la petición (req.body) siempre trae la propiedad titulo, que esta contiene texto válido y que no es nula ni está vacía.

     * No maneja errores de base de datos: La función connection.query() no implementa un callback para verificar si la operación falló, ni se encapsula el proceso en una estructura que prevenga que la app falle si la base de datos no está disponible.

     * Respuesta HTTP asíncrona descoordinada: Se ejecuta res.send("Libro agregado") inmediatamente después de invocar connection.query(). Como las consultas a bases de datos en Node.js son asíncronas, el servidor responderá exitosamente al cliente antes de que MySQL termine realmente de insertar el libro, imposibilitando saber si la inserción fue exitosa o falló.

    b) Qué podría fallar, qué falta validar y qué se mejoraría

     * Qué podría fallar: Si un usuario ingresa como título un texto con una comilla simple pr ej: "L'lyr" la consulta SQL se romperá sintácticamente y lanzará un error. Si ingresa código malicioso, se alterará el comportamiento de la base de datos.

     * Qué falta validar: Comprobar que req.body.titulo exista, que sea de tipo string y que su longitud no sea vacía o excesivamente larga para el tamaño permitido en la columna de la tabla.

     * Qué mejoraría: Implementar consultas preparadas (placeholder ?) para sanitizar los inputs de forma nativa por el driver mysql, agregar un bloque de control de errores (error, filas), y responder al cliente dentro del callback asegurando que la base de datos realmente guardó el registro.

    c) Propuesta de versión mejorada

     [Ver código corregido en codigo_a02.js](./codigo_ao2.js)
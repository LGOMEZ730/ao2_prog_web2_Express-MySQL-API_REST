
    app.post('/libros', (req, res) => {
    const titulo = req.body.titulo;

    // 1.Validacion de datos
    if (!titulo || typeof titulo !== 'string' || titulo.trim() === '') {
        return res.status(400).send("Error: El campo 'titulo' es requerido y debe ser un texto válido.");
    }

    // 2. Consultas preparadas (?) para evitar inyeccion SQL

    connection.query(
        "INSERT INTO libros (titulo) VALUES (?)", 
        [titulo.trim()], 
        (error, resultado) => {
            
            // 3. Control de errores de BD
            if (error) {
                console.error("Error al insertar en la base de datos:", error);
                return res.status(500).send("Ocurrió un error interno en el servidor al intentar guardar el libro.");
            }

            // 4. Respuesta dentro del flujo asincrono
            // Se responde solo cuando MySQL confirma el exito de la operacion

            res.status(201).json({
                mensaje: "Libro agregado con éxito",
                id: resultado.insertId
            });
        }
    );
});
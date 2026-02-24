const express = require('express');
const sql = require('mssql');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Configuración
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// Configuración de la base de datos
const dbConfig = {
    server: process.env.DB_SERVER || 'mcdelivery-server-ax.database.windows.net',
    database: process.env.DB_DATABASE || 'mcdelivery-db',
    user: process.env.DB_USER || 'adminMcDonalds',
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: true,
        trustServerCertificate: false,
        enableArithAbort: true
    }
};

// Ruta principal - mostrar menú
app.get('/', async (req, res) => {
    try {
        await sql.connect(dbConfig);
        const result = await sql.query`SELECT * FROM Products`;
        res.render('index', { products: result.recordset, error: null, success: null });
    } catch (err) {
        console.error('Error de BD:', err);
        res.render('index', { products: [], error: 'Error de conexión a la base de datos', success: null });
    }
});

// Ruta para hacer pedido
app.post('/order', async (req, res) => {
    const { productId } = req.body;
    
    try {
        await sql.connect(dbConfig);
        await sql.query`INSERT INTO Orders (ProductID) VALUES (${productId})`;
        
        // Obtener productos nuevamente para mostrar
        const result = await sql.query`SELECT * FROM Products`;
        res.render('index', { 
            products: result.recordset, 
            error: null, 
            success: '¡Pedido realizado con éxito!' 
        });
    } catch (err) {
        console.error('Error al hacer pedido:', err);
        // En caso de error, intentamos obtener productos para mostrar
        try {
            const result = await sql.query`SELECT * FROM Products`;
            res.render('index', { 
                products: result.recordset, 
                error: 'Error al procesar el pedido', 
                success: null 
            });
        } catch {
            res.render('index', { 
                products: [], 
                error: 'Error al procesar el pedido y conectar con BD', 
                success: null 
            });
        }
    }
});

app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
});
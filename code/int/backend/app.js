const express = require('express');
const cookieParser = require('cookie-parser');
require('dotenv').config();

// =============================================
// SINGLETON - PATRÓN SINGLETON PARA LA BASE DE DATOS
// =============================================
// El Singleton está en: src/config/database.js
// Este patrón garantiza que solo exista UNA instancia
// de la conexión a la base de datos en toda la aplicación
// =============================================
const db = require('./src/config/database'); // ← AQUÍ ESTÁ EL SINGLETON

// =============================================
// IMPORTAR MIDDLEWARE PERSONALIZADOS
// =============================================
const { corsMiddleware, handlePreflight } = require('./src/middleware/corsMiddleware');
const { requestLogger } = require('./src/middleware/loggingMiddleware');
const { errorHandler, notFoundHandler } = require('./src/middleware/errorHandlerMiddleware');

// Importar rutas
const authRoutes = require('./src/routes/authRoutes');
const registroRoutes = require('./src/routes/registroRoutes');
const vehiculoRoutes = require('./src/routes/vehiculoRoutes');
const tipoVehiculoRoutes = require('./src/routes/tipoVehiculoRoutes');
const clienteRoutes = require('./src/routes/clienteRoutes');
const espacioRoutes = require('./src/routes/espacioRoutes');
const usuarioRoutes = require('./src/routes/usuariosRoutes');
const tarifaRoutes = require('./src/routes/tarifaRoutes');
const reporteRoutes = require('./src/routes/reporteRoutes');
const { ensureRegistroEstadoColumn } = require('./src/utils/schemaUtils');



const app = express();
const PORT = process.env.PORT || 3000;

// =============================================
// MIDDLEWARES GLOBALES
// =============================================

// 1. CORS - Configuración centralizada por entorno
app.use(corsMiddleware);
app.use(handlePreflight);

// 2. Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Cookies parser (para refresh tokens)
app.use(cookieParser());

// 4. Logger - Registra todas las peticiones HTTP
app.use(requestLogger);

// =============================================
// RUTAS DE LA API
// =============================================

// Rutas públicas (sin autenticación)
app.use('/api/auth', authRoutes);

// Rutas protegidas (con autenticación)
app.use('/api/registros', registroRoutes);
app.use('/api/vehiculos', vehiculoRoutes);
app.use('/api/tiposvehiculo', tipoVehiculoRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/espacios', espacioRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/tarifas', tarifaRoutes);
app.use('/api/reportes', reporteRoutes);
// =============================================
// RUTAS BÁSICAS DEL SISTEMA
// =============================================

// Ruta de bienvenida
app.get('/', (req, res) => {
    res.json({
        message: '🚀 Sistema de Estacionamiento ParkingDB API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        endpoints: {
            auth: '/api/auth',
            registros: '/api/registros',
            vehiculos: '/api/vehiculos',
            clientes: '/api/clientes',
            espacios: '/api/espacios',
            usuarios: '/api/usuarios'
        }
    });
});

// Health check del sistema
app.get('/health', async (req, res) => {
    const dbStatus = await db.testConnection();
    res.json({
        status: 'OK',
        database: dbStatus ? 'Connected' : 'Disconnected',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
        version: '1.0.0'
    });
});

// =============================================
// MANEJO DE ERRORES
// =============================================

// 1. Ruta no encontrada (404)
app.use(notFoundHandler);

// 2. Error handler centralizado
app.use(errorHandler);

// =============================================
// INICIO DEL SERVIDOR
// =============================================
app.listen(PORT, async () => {
    console.log('='.repeat(60));
    console.log('🚀 SISTEMA DE ESTACIONAMIENTO PARKINGDB');
    console.log('='.repeat(60));
    console.log(`📍 Servidor corriendo en: http://localhost:${PORT}`);
    console.log(`📊 Entorno: ${process.env.NODE_ENV}`);
    console.log(`🗄️  Base de datos: ${process.env.DB_NAME}`);
    console.log(`⏰ Iniciado: ${new Date().toISOString()}`);
    console.log('='.repeat(60));
    
    // Test de conexión a la base de datos
    console.log('🔍 Probando conexión a la base de datos...');
    const dbConnected = await db.testConnection();
    
    if (dbConnected) {
        console.log('✅ Sistema listo para recibir peticiones');
    } else {
        console.log('⚠️  Sistema iniciado pero sin conexión a BD');
    }

    console.log('🧱 Verificando integridad de columnas requeridas...');
    try {
        const { created } = await ensureRegistroEstadoColumn();
        if (created) {
            console.log('🟢 Columna registro_estado creada automáticamente');
        } else {
            console.log('🟢 Columna registro_estado ya existe');
        }
    } catch (schemaError) {
        console.error('⚠️ No se pudo validar registro_estado:', schemaError.message);
    }
    console.log('='.repeat(60));
});
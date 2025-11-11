const express = require('express');
const cors = require('cors');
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

// Importar rutas
const authRoutes = require('./src/routes/authRoutes');
const registroRoutes = require('./src/routes/registroRoutes');
const vehiculoRoutes = require('./src/routes/vehiculoRoutes');
const tipoVehiculoRoutes = require('./src/routes/tipoVehiculoRoutes');
const clienteRoutes = require('./src/routes/clienteRoutes');
const espacioRoutes = require('./src/routes/espacioRoutes');
const usuarioRoutes = require('./src/routes/usuariosRoutes');
const tarifaRoutes = require('./src/routes/tarifaRoutes');



const app = express();
const PORT = process.env.PORT || 3000;

// =============================================
// MIDDLEWARES 
// 
// =============================================
// Configuración de CORS
app.use(cors({
    origin: '*', // Permitir cualquier origen en desarrollo
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Para leer cookies (refresh token)


// Logger middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});
// Logging middleware
app.use((req, res, next) => {
    console.log(`📥 ${req.method} ${req.path}`);
    next();
});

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

// Manejo de errores 404
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada',
        path: req.originalUrl
    });
});

// Manejo de errores global
app.use((error, req, res, next) => {
    console.error('❌ Error global:', error);
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Contacte al administrador'
    });
});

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
    console.log('='.repeat(60));
});
# IMPLEMENTACIÓN SOFT DELETE - Reportes Estacionamiento Los Portales
Fecha: 29/11/2025

## Resumen de Cambios Realizados

### ✅ TAREA 1: Corrección de Exportación de Datos Históricos

**Problema:** Los registros con operarios inactivos/eliminados no aparecían en las exportaciones debido al uso de `INNER JOIN`.

**Solución:** Se cambiaron todos los `INNER JOIN Usuarios` a `LEFT JOIN Usuarios` en `RegistroDAO.js`.

**Archivos Modificados:**
- `backend/src/daos/RegistroDAO.js`

**Cambios Específicos:**
1. Línea 134: `INNER JOIN Usuarios u1` → `LEFT JOIN Usuarios u1` (operarioEntrada)
2. Línea 176: `INNER JOIN Usuarios u1` → `LEFT JOIN Usuarios u1` (obtenerRegistrosPorMes)
3. Línea 306: `INNER JOIN Usuarios ue` → `LEFT JOIN Usuarios ue` (estadísticas entrada)
4. Línea 319: `INNER JOIN Usuarios us` → `LEFT JOIN Usuarios us` (estadísticas salida)
5. Línea 648: `INNER JOIN Usuarios u` → `LEFT JOIN Usuarios u` (obtenerIngresosPorOperario)

---

### ✅ TAREA 2: Implementación de Soft Delete en Reportes

#### Base de Datos
Se agregaron 3 nuevas columnas a la tabla `Reportes`:
- `estadoReporte` TINYINT(1) NOT NULL DEFAULT 1 (1=Activo, 0=Eliminado)
- `fechaEliminacion` DATETIME DEFAULT NULL
- `eliminadoPor` INT DEFAULT NULL

**Script SQL creado:** `BaseDeDatos/soft_delete_reportes.sql`

#### Backend - Nuevos Archivos Creados

1. **`backend/src/daos/ReporteDAO.js`**
   - `obtenerReportesActivos()` - Lista reportes con estadoReporte=1
   - `obtenerReportesPendientes()` - Lista reportes pendientes
   - `obtenerReportePorId(id)` - Detalle de un reporte
   - `crearReporte(datos)` - Crear nuevo reporte
   - `actualizarReporte(id, datos)` - Editar reporte
   - `eliminarLogico(id, usuarioId)` - **SOFT DELETE** (UPDATE, NO DELETE)
   - `restaurarReporte(id)` - Restaurar reporte eliminado
   - `obtenerReportesEliminados()` - Listar reportes eliminados
   - `obtenerEstadisticas()` - Estadísticas generales

2. **Actualizaciones a `ReporteController.js`**
   - `obtenerReportesPendientes()` - GET /api/reportes/pendientes
   - `obtenerReportePorId()` - GET /api/reportes/pendientes/:id
   - `actualizarReporte()` - PUT /api/reportes/pendientes/:id
   - `eliminarReporteLogico()` - DELETE /api/reportes/pendientes/:id (**SOFT DELETE**)
   - `restaurarReporte()` - PUT /api/reportes/pendientes/:id/restaurar
   - `obtenerReportesEliminadosLogicos()` - GET /api/reportes/eliminados-logicos
   - `obtenerEstadisticasReportes()` - GET /api/reportes/estadisticas-reportes

3. **Actualizaciones a `reporteRoutes.js`**
   - GET `/api/reportes/pendientes` - Listar reportes pendientes
   - GET `/api/reportes/pendientes/:id` - Ver detalle de reporte
   - PUT `/api/reportes/pendientes/:id` - Editar reporte
   - DELETE `/api/reportes/pendientes/:id` - Soft Delete
   - PUT `/api/reportes/pendientes/:id/restaurar` - Restaurar reporte
   - GET `/api/reportes/eliminados-logicos` - Ver reportes eliminados
   - GET `/api/reportes/estadisticas-reportes` - Estadísticas

#### Frontend - Nuevos Archivos Creados

1. **`frontend/js/services/reportePendienteService.js`**
   - Servicio para comunicación con el backend
   - Métodos: obtenerReportesPendientes, eliminarReporte, restaurarReporte, etc.
   - Funciones helper: formatearFecha, obtenerNombreTipo

2. **`frontend/js/pages/reportesPendientes.js`**
   - Lógica de la interfaz de usuario
   - Funciones: cargarReportesPendientes, verDetalleReporte, confirmarEliminarReporte, restaurarReporte
   - Notificaciones toast para feedback al usuario

3. **Actualización a `reporteAdministrador.html`**
   - Nueva sección: "Reportes Generados (No Exportados)"
   - Tabla con columnas: ID, Tipo, Fecha Generación, Período, Generado Por, Acciones
   - Botones: Ver Detalle, Eliminar (Soft Delete)
   - Modal de confirmación de eliminación
   - Modal para ver reportes eliminados
   - Estadísticas: Total Activos, Eliminados, Tipos Diferentes

---

## Estructura de Archivos Modificados/Creados

```
backend/src/
├── daos/
│   ├── RegistroDAO.js      (MODIFICADO - INNER JOIN → LEFT JOIN)
│   └── ReporteDAO.js       (NUEVO)
├── controllers/
│   └── ReporteController.js (MODIFICADO - Nuevos métodos soft delete)
└── routes/
    └── reporteRoutes.js     (MODIFICADO - Nuevas rutas)

frontend/
├── js/
│   ├── services/
│   │   └── reportePendienteService.js (NUEVO)
│   └── pages/
│       └── reportesPendientes.js      (NUEVO)
└── pages/
    └── reporteAdministrador.html      (MODIFICADO - Nueva sección)

BaseDeDatos/
└── soft_delete_reportes.sql (NUEVO - Script SQL)
```

---

## Cómo Funciona el Soft Delete

### Al Eliminar un Reporte:
```sql
-- NO se usa: DELETE FROM Reportes WHERE id = ?

-- SE USA:
UPDATE Reportes 
SET 
    estadoReporte = 0,
    fechaEliminacion = NOW(),
    eliminadoPor = ?
WHERE id = ? AND estadoReporte = 1
```

### Al Restaurar un Reporte:
```sql
UPDATE Reportes 
SET 
    estadoReporte = 1,
    fechaEliminacion = NULL,
    eliminadoPor = NULL
WHERE id = ? AND estadoReporte = 0
```

### Filtrado por Estado:
- Reportes Activos: `WHERE estadoReporte = 1`
- Reportes Eliminados: `WHERE estadoReporte = 0`

---

## Testing

### Verificar en Base de Datos:
```sql
-- Ver estructura actualizada
DESCRIBE Reportes;

-- Ver reportes activos
SELECT * FROM Reportes WHERE estadoReporte = 1;

-- Ver reportes eliminados
SELECT * FROM Reportes WHERE estadoReporte = 0;
```

### Endpoints API:
```bash
# Listar pendientes
GET http://localhost:3000/api/reportes/pendientes

# Ver detalle
GET http://localhost:3000/api/reportes/pendientes/1

# Soft Delete
DELETE http://localhost:3000/api/reportes/pendientes/1

# Restaurar
PUT http://localhost:3000/api/reportes/pendientes/1/restaurar

# Ver eliminados
GET http://localhost:3000/api/reportes/eliminados-logicos
```

---

## Notas Importantes

1. **Los datos nunca se borran físicamente** - Se mantiene historial completo para auditoría
2. **Incluye registro de quién eliminó** - Campo `eliminadoPor` guarda ID del usuario
3. **Incluye timestamp de eliminación** - Campo `fechaEliminacion` guarda fecha y hora
4. **Restauración completa** - Los reportes eliminados pueden recuperarse
5. **Compatibilidad** - Los reportes existentes mantienen estadoReporte=1 por defecto

---

## Estado Actual de la Base de Datos

```
Reportes existentes: 3
- ID: 1 | Tipo: Ingresos Diarios | Estado: 1 (Activo)
- ID: 2 | Tipo: Ocupación de Espacios | Estado: 1 (Activo)
- ID: 3 | Tipo: Vehículos Registrados | Estado: 1 (Activo)
```

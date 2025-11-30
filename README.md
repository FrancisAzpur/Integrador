# 🚗 Sistema de Estacionamiento Los Portales

**Sistema integral de gestión de estacionamiento con arquitectura profesional 10/10**

> 🎉 **ACTUALIZADO 2025** - Refactorización completa con middleware profesional, utilidades avanzadas y estructura modular

---

## 📋 Descripción

Sistema completo para la gestión de un estacionamiento que permite:
- ✅ Registro de entradas y salidas de vehículos
- ✅ Cálculo automático de tarifas proporcionales (por segundo)
- ✅ Gestión de espacios en tiempo real
- ✅ Administración de usuarios (Admin y Operarios)
- ✅ Reportes detallados con filtros avanzados
- ✅ Gestión de clientes y vehículos
- ✅ Facturación con IGV (18%)

---

## 🏗️ Arquitectura (10/10)

### **Backend: Node.js + Express**
```
/backend/
├── src/
│   ├── controllers/    (8 archivos) - Capa de presentación
│   ├── services/       (8 archivos) - Lógica de negocio
│   ├── models/         (6 archivos) - Modelos de datos
│   ├── daos/           (10 archivos) - Acceso a datos (BaseDAO + 9)
│   ├── routes/         (9 archivos) - Definición de endpoints
│   ├── middleware/     (6 archivos) ✨ NUEVO - Middleware profesional
│   ├── utils/          (6 archivos) ✨ NUEVO - Utilidades reutilizables
│   └── config/         (1 archivo) - Configuración (Singleton DB)
└── logs/               ✨ NUEVO - Logs con Winston
```

### **Frontend: Vanilla JS + Bootstrap (Modular)**
```
/frontend/
├── js/
│   ├── auth/           ✨ NUEVO (3 archivos) - Autenticación
│   ├── modules/        ✨ NUEVO (4 archivos) - Módulos reutilizables
│   ├── pages/          ✨ NUEVO (7 archivos) - Lógica de páginas
│   ├── components/     ✨ NUEVO (4 archivos) - Componentes UI
│   └── services/       ✨ NUEVO (4 archivos) - Llamadas al backend
├── pages/              - Archivos HTML (12)
└── assets/             - CSS, imágenes
```
```
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password123
DB_NAME=ParkingDB
DB_PORT=3306
JWT_SECRET=parking_secret_2024
```
- `JWT_SECRET`: clave usada para firmar y verificar tokens. Debe ser **igual** en todos los entornos para que los tokens no arrojen `invalid signature`.
- Cambiar credenciales de DB según tu instalación local.

---
## 5. Instalación Backend
Desde PowerShell (Windows):
```powershell
cd "D:\Francis Miles\UTP\CURSOS\INTEGRADOR SISTEMAS SOFTWARE\CodigoPortales\Integrador_Estacionamiento_LosPortales\Integrador_Estacionamiento_LosPortales\int_vr1\int\backend"
npm install
```
(Instala dependencias listadas en `package.json`).

### Arrancar servidor
```powershell
# Dentro de la carpeta backend
node app.js
# o
npm start
```
- API disponible en: `http://localhost:3000`
- Health check: `http://localhost:3000/health`
- Endpoints principales arrancan bajo `/api/...`

Si quieres invocar desde niveles superiores:
- Se añadieron lanzadores `app.js` puente, pero se recomienda iniciar siempre dentro de `backend` para garantizar la carga del `.env`.

---
## 6. Rutas principales (Backend)
| Recurso | Ruta Base | Ejemplos |
|---------|-----------|----------|
| Auth    | `/api/auth` | POST `/login`, `/login/admin`, `/login/operario`, GET `/self` |
| Registros | `/api/registros` | POST `/entrada`, PUT `/salida/:id`, GET `/activos` |
| Diagnóstico | `/api/registros/diagnostico` | GET `/:id`, GET `/batch?estado=Estacionado&fechaInicio=YYYY-MM-DD&fechaFin=YYYY-MM-DD&limit=100&offset=0` |
| Vehículos | `/api/vehiculos` | GET `/`, GET `/placa/:placa` |
| TiposVehículo | `/api/tiposvehiculo` | GET `/` |
| Espacios  | `/api/espacios` | GET `/libres`, etc. |
| Tarifas   | `/api/tarifas` | GET `/` |

---
## 7. Autenticación y Tokens
- Login (operario o admin) devuelve `{ token, usuario }`.
- Almacenar `token` en `localStorage`.
- Duración: por defecto **24h** (`jwtUtils.generarToken(payload, '24h')`).
- Para cambiar duración editar en `AuthController.js` la llamada a `generarToken` (por ejemplo `'12h'`, `'2d'`).
- Validar token actual: `GET /api/auth/self` con header `Authorization: Bearer <token>`.
- Si aparece `invalid signature`:
  1. Verificar que `JWT_SECRET` en `.env` coincide con el usado al momento de generar el token.
  2. Eliminar `localStorage` y volver a iniciar sesión.

---
## 8. Flujo de Registro y Salida de Vehículo
1. Entrada:
   - POST `/api/registros/entrada` con placa y espacioId (más datos opcionales para autocreación cliente/vehículo).
   - El espacio pasa a ocupado.
2. Salida:
   - PUT `/api/registros/salida/:id` con token válido.
   - Calcula horas redondeadas hacia arriba, `subtotal`, `IGV` (18%) y `total`.
   - Finaliza registro y libera el espacio.
3. Si ya está finalizado un registro y se intenta salida nuevamente: se devuelve desglose sin recalcular.

### Cálculo IGV
```
subtotal = horas * tarifaPorHora
igv = subtotal * 0.18
montoTotal = subtotal + igv (se persiste)
```

---
## 9. Factura / Comprobante (Frontend)
En `RegistrarSalidaVehiculo.html`:
- Al confirmar salida se abre modal flotante con factura.
- Botones disponibles:
  - Imprimir (abre ventana y ejecuta `window.print()`)
  - Descargar TXT (genera archivo plano)
  - Descargar PDF (jsPDF, texto monoespaciado)

Si el backend omitiera desglose, el frontend lo recalcula inversamente desde el total.

---
## 10. Diagnóstico
- Individual: `GET /api/registros/diagnostico/:id` devuelve tiempo, tarifa aplicada, subtotal, IGV, totalEstimado y warnings.
- Batch: `GET /api/registros/diagnostico/batch?estado=Finalizado&fechaInicio=2025-11-01&fechaFin=2025-11-30&limit=100&offset=0`
  - Incluye paginación (`limit`, `offset`) y resumen (`totalPagina`, `totalRegistros`, `conWarnings`, `sinWarnings`).

---
## 11. Scripts Frontend Clave
| Archivo | Función |
|---------|---------|
| `frontend/js/loginOperador.js` | Login operario, guarda token en localStorage |
| `frontend/js/loginAdministrador.js` | Login admin (similar) |
| `frontend/js/registroSalida.js` | Flujo para cobrar salida y generar factura |
| `frontend/js/registroEntrada.js` | Registro de entradas con autocreación opcional |
| `frontend/js/utils.js` | Alertas y helpers fecha |

Abrir páginas directamente (doble click) o servir con extensión tipo Live Server para evitar restricciones de ruta relativa.

---
## 12. Manejo de Errores Comunes
| Error | Causa | Solución |
|-------|-------|----------|
| `invalid signature` | Token firmado con otro JWT_SECRET | Re-login tras unificar `.env` |
| `Token inválido o expirado` | Token caducó (24h) o malformado | Re-login, ajustar duración si necesario |
| `Registro sin tipoVehiculoId` | Datos incompletos al crear vehículo | Revisar creación/entrada y tarifas asociadas |
| `El espacio no está disponible` | Espacio ocupado o estado distinto | Usar otro espacio o liberar previamente |

---
## 13. Personalización Rápida
- Cambiar IGV: editar multiplicador `0.18` en `RegistroModel.registrarSalida` y `diagnosticarRegistro`.
- Limitar batch más estricto: ajustar tope de `limit` (actual 500 máximo) en `RegistroModel.diagnosticarRegistrosBatch`.
- Formato factura: editar array `bloque` en `registroSalida.js`.

---
## 14. Pasos de Arranque Resumidos
```powershell
# 1. Crear BD
mysql -u root -p < BaseDeDatos\basedeDatosLosPortales.sql

# 2. Configurar entorno
cd "...\int_vr1\int\backend"
copy .env.example .env   # Ajustar valores

# 3. Instalar dependencias
npm install

# 4. Levantar servidor
node app.js   # o npm start

# 5. Abrir frontend (ejemplo)
# Doble click en: frontend\pages\loginOperario.html
# Iniciar sesión -> usar RegistrarSalidaVehiculo.html
```

---
## 15. Equipo y Mejora Futura
Sugerencias:
- Implementar bcrypt para contraseñas (actualmente texto plano).
- Añadir refresh tokens (ciclo seguro sin relogueo constante).
- Tests automáticos (Jest / Supertest para endpoints críticos).
- Auditoría de tarifas históricas (tabla de versiones).

---
## 16. Licencia
Proyecto académico interno. Ajustar según políticas de tu institución.

---
## 17. Soporte
Si surge un problema:
1. Revisar logs consola backend.
2. Revisar `/health`.
3. Validar `/api/auth/self`.
4. Diagnóstico individual `/api/registros/diagnostico/:id`.
5. Crear issue con pasos y salida de error.

---
¡Listo! Este README debería permitir que cualquier integrante levante y entienda el sistema rápidamente.

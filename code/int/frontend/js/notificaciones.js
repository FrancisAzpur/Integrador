// ==========================================
// SISTEMA DE NOTIFICACIONES
// ==========================================
// Este módulo contiene funciones para mostrar mensajes visuales al usuario
// de forma elegante y profesional


/**
 * FUNCIÓN 1: Mostrar Notificación (Toast)
 * ========================================
 * Esta función crea y muestra una pequeña notificación flotante en la pantalla
 * similar a las notificaciones de Android o iOS
 * 
 * @param {string} mensaje - El texto que quieres mostrar al usuario
 * @param {string} tipo - El tipo de mensaje: 'success', 'error', 'warning', 'info'
 * @param {number} duracion - Cuánto tiempo (en milisegundos) se mostrará el mensaje
 * 
 * Ejemplo de uso:
 * mostrarNotificacion('¡Usuario creado exitosamente!', 'success', 3000);
 */
function mostrarNotificacion(mensaje, tipo = 'info', duracion = 3000) {
    // Paso 1: Crear un nuevo elemento HTML de tipo <div>
    // Este será nuestro contenedor de la notificación
    const notificacion = document.createElement('div');
    
    // Paso 2: Asignar clases CSS al elemento
    // La clase 'notificacion' tiene los estilos base
    // La variable 'tipo' agrega estilos específicos según el tipo de mensaje
    notificacion.className = `notificacion ${tipo}`;
    
    // Paso 3: Definir los íconos para cada tipo de notificación
    // Es un objeto que mapea cada tipo con su emoji correspondiente
    const iconos = {
        'success': '✅',  // Para mensajes de éxito
        'error': '❌',    // Para mensajes de error
        'warning': '⚠️',  // Para advertencias
        'info': 'ℹ️'      // Para información general
    };
    
    // Paso 4: Construir el contenido HTML interno de la notificación
    // Usamos template strings (backticks `) para insertar variables
    notificacion.innerHTML = `
        <span class="notificacion-icono">${iconos[tipo] || 'ℹ️'}</span>
        <span class="notificacion-mensaje">${mensaje}</span>
    `;
    // Nota: ${iconos[tipo] || 'ℹ️'} significa:
    // "Usa el ícono del tipo especificado, o si no existe, usa ℹ️ por defecto"
    
    // Paso 5: Agregar la notificación al final del <body> del documento
    // Esto hace que sea visible en la página
    document.body.appendChild(notificacion);
    
    // Paso 6: Animar la entrada de la notificación
    // setTimeout() ejecuta código después de cierto tiempo (100ms en este caso)
    setTimeout(() => {
        // Agregar la clase 'show' activa la animación CSS
        notificacion.classList.add('show');
    }, 100);
    
    // Paso 7: Remover la notificación después del tiempo especificado
    setTimeout(() => {
        // Primero quitamos la clase 'show' para animar la salida
        notificacion.classList.remove('show');
        
        // Esperamos 300ms más para que termine la animación de salida
        setTimeout(() => {
            // Finalmente eliminamos el elemento del DOM completamente
            notificacion.remove();
        }, 300);
    }, duracion);
}


/**
 * FUNCIÓN 2: Mostrar Modal de Confirmación
 * =========================================
 * Esta función muestra una ventana emergente (modal) que pide confirmación al usuario
 * antes de realizar una acción importante (como eliminar un registro)
 * 
 * @param {string} mensaje - El mensaje de confirmación que se muestra al usuario
 * @param {Function} onConfirm - Función que se ejecuta si el usuario confirma
 * @param {Function} onCancel - Función que se ejecuta si el usuario cancela (opcional)
 * 
 * Ejemplo de uso:
 * mostrarConfirmacion(
 *   '¿Estás seguro de eliminar este usuario?',
 *   () => { console.log('Usuario eliminado'); },
 *   () => { console.log('Cancelado'); }
 * );
 */
function mostrarConfirmacion(mensaje, onConfirm, onCancel) {
    // Paso 1: Crear el contenedor principal del modal (overlay)
    // Este será el fondo oscuro semi-transparente que cubre toda la pantalla
    const overlay = document.createElement('div');
    overlay.className = 'confirmacion-overlay';
    
    // Paso 2: Construir todo el HTML del modal de confirmación
    // Incluye: cabecera, cuerpo con el mensaje, y botones de acción
    overlay.innerHTML = `
        <div class="confirmacion-modal">
            <div class="confirmacion-header">
                <h3>⚠️ Confirmación</h3>
            </div>
            <div class="confirmacion-body">
                <p>${mensaje}</p>
            </div>
            <div class="confirmacion-footer">
                <button class="btn-cancelar" id="btn-cancelar-conf">Cancelar</button>
                <button class="btn-confirmar" id="btn-confirmar-conf">Confirmar</button>
            </div>
        </div>
    `;
    
    // Paso 3: Agregar el modal al <body> del documento
    document.body.appendChild(overlay);
    
    // Paso 4: Configurar el evento del botón "Confirmar"
    // getElementById() busca el elemento con ese ID específico
    document.getElementById('btn-confirmar-conf').addEventListener('click', () => {
        // Cuando se hace clic en "Confirmar":
        // 1. Eliminar el modal de la pantalla
        overlay.remove();
        
        // 2. Si se proporcionó una función onConfirm, ejecutarla
        if (onConfirm) {
            onConfirm();  // Llamar a la función de confirmación
        }
    });
    
    // Paso 5: Configurar el evento del botón "Cancelar"
    document.getElementById('btn-cancelar-conf').addEventListener('click', () => {
        // Cuando se hace clic en "Cancelar":
        // 1. Eliminar el modal de la pantalla
        overlay.remove();
        
        // 2. Si se proporcionó una función onCancel, ejecutarla
        if (onCancel) {
            onCancel();  // Llamar a la función de cancelación
        }
    }); // ← ¡CORREGIDO! Se eliminó la "s" que causaba el error
    
    // Paso 6: Permitir cerrar el modal haciendo clic fuera de él
    overlay.addEventListener('click', (e) => {
        // e.target es el elemento que recibió el clic
        // Si el clic fue directamente en el overlay (no en el modal interior)
        if (e.target === overlay) {
            overlay.remove();  // Cerrar el modal
            
            // Ejecutar la función de cancelación si existe
            if (onCancel) {
                onCancel();
            }
        }
    });
    
    // Paso 7: Animar la entrada del modal
    // Esperamos 10ms y agregamos la clase 'show' para activar la animación CSS
    setTimeout(() => {
        overlay.classList.add('show');
    }, 10);
}


// ==========================================
// NOTAS IMPORTANTES PARA PRINCIPIANTES
// ==========================================

// 1. PARÁMETROS POR DEFECTO:
//    En la línea: function mostrarNotificacion(mensaje, tipo = 'info', duracion = 3000)
//    Los valores = 'info' y = 3000 son valores por defecto
//    Si no pasas esos parámetros al llamar la función, se usan estos valores automáticamente

// 2. ARROW FUNCTIONS (=>):
//    () => { código }
//    Es una forma corta de escribir: function() { código }
//    Se usa mucho en callbacks (funciones que se pasan como parámetros)

// 3. TEMPLATE STRINGS:
//    `Texto ${variable} más texto`
//    Las comillas invertidas (`) permiten insertar variables dentro del texto
//    usando ${nombreVariable}

// 4. setTimeout():
//    setTimeout(() => { código }, milisegundos)
//    Ejecuta el código después de esperar el tiempo especificado
//    1000 milisegundos = 1 segundo

// 5. CONDICIONAL CORTO (||):
//    iconos[tipo] || 'ℹ️'
//    Significa: "Usa iconos[tipo], pero si es undefined o null, usa 'ℹ️'"

// 6. addEventListener():
//    elemento.addEventListener('click', función)
//    Ejecuta la función cuando el usuario hace clic en el elemento

// 7. classList.add() y classList.remove():
//    Son métodos para agregar o quitar clases CSS de un elemento
//    Útiles para activar animaciones o cambiar estilos

// 8. document.body.appendChild():
//    Agrega un elemento al final del <body> del HTML
//    Es como hacer "pegar" el elemento en la página

// 9. element.remove():
//    Elimina completamente el elemento del DOM (del HTML)
//    Ya no será visible ni accesible

// 10. if (onConfirm):
//     Verifica si la función onConfirm existe antes de llamarla
//     Evita errores si no se pasó la función como parámetro

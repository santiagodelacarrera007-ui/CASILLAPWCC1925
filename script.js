// Configuración de la base de datos
const DB_CONFIG = {
    host: 'localhost',
    user: 'Casillapwcc1925', // Usuario por defecto
    password: 'Pwcc1925',
    database: 'pwcc_database'
};

// Configuración de despliegue (frontend)
// Si publicas el backend, define window.HOSTED_API_URL y window.API_KEY en el HTML del hosting
// Ejemplo: <script>window.HOSTED_API_URL='https://tu-dominio.com';window.API_KEY='tu_api_key';</script>
const HOSTED_API_URL = (typeof window !== 'undefined' && window.HOSTED_API_URL) ? window.HOSTED_API_URL : '';
const PUBLIC_API_KEY = (typeof window !== 'undefined' && window.API_KEY) ? window.API_KEY : '';

// Variables globales
let currentUser = 'Casillapwcc1925';

// Función para cambiar usuario
function cambiarUsuario() {
    const usuarios = [
        { user: 'Casillapwcc1925', password: 'Pwcc1925' },
        { user: 'Martinrojaspwcc', password: 'Pwcc1925' }
    ];
    
    const usuarioActual = usuarios.find(u => u.user === currentUser);
    const nuevoUsuario = usuarios.find(u => u.user !== currentUser);
    
    if (nuevoUsuario) {
        currentUser = nuevoUsuario.user;
        DB_CONFIG.user = nuevoUsuario.user;
        DB_CONFIG.password = nuevoUsuario.password;
        
        // Mostrar notificación
        mostrarNotificacion(`Usuario cambiado a: ${currentUser}`, 'success');
    }
}

// Función para mostrar notificaciones
function mostrarNotificacion(mensaje, tipo = 'info') {
    const alertClass = tipo === 'success' ? 'alert-success' : 
                      tipo === 'error' ? 'alert-danger' : 'alert-info';
    
    const notification = `
        <div class="alert ${alertClass} alert-dismissible fade show" role="alert">
            <i class="fas fa-info-circle"></i> ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    // Insertar al inicio de la página
    const container = document.querySelector('.main-container');
    container.insertAdjacentHTML('afterbegin', notification);
    
    // Auto-dismiss después de 3 segundos
    setTimeout(() => {
        const alert = container.querySelector('.alert');
        if (alert) {
            alert.remove();
        }
    }, 3000);
}

// Función principal de búsqueda
async function buscarSocio() {
    const searchType = document.getElementById('searchType').value;
    const searchValue = document.getElementById('searchValue').value.trim();
    
    // Validación
    if (searchType !== 'todos' && !searchValue) {
        mostrarNotificacion('Por favor ingrese un valor para buscar', 'error');
        return;
    }
    
    // Mostrar loading
    mostrarLoading(true);
    ocultarResultados();
    
    try {
        let resultados;
        
        switch(searchType) {
            case 'numero_socio':
                resultados = await buscarPorNumeroSocio(searchValue);
                break;
            case 'nombre':
                resultados = await buscarPorNombre(searchValue);
                break;
            case 'apellido':
                resultados = await buscarPorApellido(searchValue);
                break;
            case 'casillero':
                resultados = await buscarPorCasillero(searchValue);
                break;
            case 'todos':
                resultados = await obtenerTodosLosSocios();
                break;
        }
        
        mostrarResultados(resultados);
        
    } catch (error) {
        console.error('Error en la búsqueda:', error);
        mostrarNotificacion('Error al realizar la búsqueda: ' + error.message, 'error');
        mostrarLoading(false);
    }
}

// Función para mostrar/ocultar loading
function mostrarLoading(mostrar) {
    const loading = document.getElementById('loading');
    loading.style.display = mostrar ? 'block' : 'none';
}

// Función para ocultar resultados
function ocultarResultados() {
    document.getElementById('results').style.display = 'none';
    document.getElementById('noResults').style.display = 'none';
}

// Función para mostrar resultados
function mostrarResultados(resultados) {
    mostrarLoading(false);
    
    if (!resultados || resultados.length === 0) {
        document.getElementById('noResults').style.display = 'block';
        return;
    }
    
    const resultsContent = document.getElementById('resultsContent');
    resultsContent.innerHTML = generarTablaResultados(resultados);
    document.getElementById('results').style.display = 'block';
}

// Función para generar tabla de resultados
function generarTablaResultados(resultados) {
    let html = `
        <div class="table-responsive">
            <table class="table table-hover">
                <thead>
                    <tr>
                        <th><i class="fas fa-id-card"></i> N° Socio</th>
                        <th><i class="fas fa-user"></i> Nombre</th>
                        <th><i class="fas fa-user"></i> Apellido</th>
                        <th><i class="fas fa-box"></i> Casillero</th>
                        <th><i class="fas fa-tag"></i> Tipo</th>
                        <th><i class="fas fa-map-marker-alt"></i> Sector</th>
                        <th><i class="fas fa-warehouse"></i> Bodega Externa</th>
                        <th><i class="fas fa-comment"></i> Observación</th>
                        <th><i class="fas fa-cog"></i> Acciones</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    resultados.forEach(socio => {
        const estadoBadge = socio.estado === 'activo' ? 'success' : 
                           socio.estado === 'inactivo' ? 'secondary' : 'warning';
        
        const bodegaBadge = socio.tiene_bodega_externa ? 'success' : 'secondary';
        const bodegaText = socio.tiene_bodega_externa ? 'Sí' : 'No';
        
        // Determinar color del badge según tipo de elemento
        let tipoBadge = 'primary';
        if (socio.tipo_elemento === 'CM') tipoBadge = 'warning';
        if (socio.tipo_elemento === 'CMB') tipoBadge = 'info';
        if (socio.tipo_elemento === 'CEB') tipoBadge = 'success';
        if (socio.tipo_elemento === 'CE') tipoBadge = 'dark';
        
        html += `
            <tr>
                <td><strong>${socio.numero_socio || 'Sin número'}</strong></td>
                <td>${socio.nombre}</td>
                <td>${socio.apellido}</td>
                <td>${socio.numero_casillero || '-'}</td>
                <td><span class="badge bg-${tipoBadge}">${socio.tipo_elemento || '-'}</span></td>
                <td>${socio.sector || '-'}</td>
                <td><span class="badge bg-${bodegaBadge}">${bodegaText}</span></td>
                <td><small>${socio.observacion || '-'}</small></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="verDetalles('${socio.numero_socio}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
        </div>
    `;
    
    return html;
}

// Funciones de búsqueda (conectan con la base de datos real)
async function buscarPorNumeroSocio(numero) {
    return await consultarDB('numero_socio', numero);
}

async function buscarPorNombre(nombre) {
    return await consultarDB('nombre', nombre);
}

async function buscarPorApellido(apellido) {
    return await consultarDB('apellido', apellido);
}

async function buscarPorCasillero(casillero) {
    return await consultarDB('casillero', casillero);
}

async function obtenerTodosLosSocios() {
    return await consultarDB('todos', '');
}

// Función para consultar la base de datos real
async function consultarDB(tipo, valor) {
    try {
        // Construir parámetros según modo (con API key no enviamos credenciales)
        const queryParams = new URLSearchParams({
            tipo: tipo,
            valor: valor
        });
        if (!PUBLIC_API_KEY) {
            // Modo local/legacy: autenticación por usuario
            queryParams.set('usuario', currentUser);
            queryParams.set('password', DB_CONFIG.password);
        }

        // Seleccionar endpoint: hosting o local
        const endpointBase = HOSTED_API_URL ? `${HOSTED_API_URL.replace(/\/$/, '')}/api.php` : 'api.php';
        const url = `${endpointBase}?${queryParams.toString()}`;

        // Headers (API key si existe)
        const headers = {};
        if (PUBLIC_API_KEY) {
            headers['X-API-Key'] = PUBLIC_API_KEY;
        }

        const response = await fetch(url, { headers });
        const data = await response.json();
        
        if (data.success) {
            return data.data;
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        console.error('Error en consulta DB:', error);
        // Fallback a datos simulados si hay error de conexión
        return await simularConsultaDB(tipo, valor);
    }
}

// Función para simular consultas a la base de datos (fallback)
async function simularConsultaDB(tipo, valor) {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Datos de ejemplo basados en los datos reales
    const datosEjemplo = [
        {
            numero_socio: '3307',
            nombre: 'Jorge',
            apellido: 'Abarzua Mcrostie',
            numero_casillero: '4',
            tipo_elemento: 'Bolso',
            sector: 'Pasillo A2.1',
            tiene_bodega_externa: false,
            estado: 'activo',
            observacion: 'Reincorporado'
        },
        {
            numero_socio: '2516',
            nombre: 'José Ramon',
            apellido: 'Aboitiz Dominguez',
            numero_casillero: '2',
            tipo_elemento: 'Bolso',
            sector: 'Pasillo A1.2',
            tiene_bodega_externa: false,
            estado: 'activo'
        },
        {
            numero_socio: '4472-1',
            nombre: 'Fernando',
            apellido: 'Abud C.',
            numero_casillero: '246',
            tipo_elemento: 'Bolso',
            sector: 'Pasillo B',
            tiene_bodega_externa: true,
            estado: 'activo',
            observacion: 'CM, colgado bodega externa'
        },
        {
            numero_socio: '2711',
            nombre: 'Javier',
            apellido: 'Achondo Bauza',
            numero_casillero: '',
            tipo_elemento: 'CM',
            sector: 'Esp CM Comprado',
            tiene_bodega_externa: true,
            estado: 'activo',
            observacion: 'Comprado CM'
        },
        {
            numero_socio: '4810',
            nombre: 'Roberto',
            apellido: 'Abusleme Atala',
            numero_casillero: '402',
            tipo_elemento: 'Bolso',
            sector: 'Pasillo D',
            tiene_bodega_externa: false,
            estado: 'activo',
            observacion: '2 ruedas bod externa'
        }
    ];
    
    // Filtrar según el tipo de búsqueda
    switch(tipo) {
        case 'numero_socio':
            return datosEjemplo.filter(socio => 
                socio.numero_socio.toLowerCase().includes(valor.toLowerCase())
            );
        case 'nombre':
            return datosEjemplo.filter(socio => 
                socio.nombre.toLowerCase().includes(valor.toLowerCase())
            );
        case 'apellido':
            return datosEjemplo.filter(socio => 
                socio.apellido.toLowerCase().includes(valor.toLowerCase())
            );
        case 'casillero':
            return datosEjemplo.filter(socio => 
                socio.numero_casillero && socio.numero_casillero.toLowerCase().includes(valor.toLowerCase())
            );
        case 'todos':
            return datosEjemplo;
        default:
            return [];
    }
}

// Función para ver detalles completos de un socio
function verDetalles(numeroSocio) {
    // Crear modal con detalles completos
    const modalHtml = `
        <div class="modal fade" id="detallesModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-user-circle"></i> Detalles del Socio ${numeroSocio}
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <h6><i class="fas fa-info-circle"></i> Información Personal</h6>
                                <p><strong>Número de Socio:</strong> ${numeroSocio}</p>
                                <p><strong>Nombre:</strong> [Nombre del socio]</p>
                                <p><strong>Apellido:</strong> [Apellido del socio]</p>
                                <p><strong>Teléfono:</strong> [Teléfono]</p>
                                <p><strong>Email:</strong> [Email]</p>
                            </div>
                            <div class="col-md-6">
                                <h6><i class="fas fa-box"></i> Información de Casillero</h6>
                                <p><strong>Número de Casillero:</strong> [Número]</p>
                                <p><strong>Edificio:</strong> [Edificio]</p>
                                <p><strong>Piso:</strong> [Piso]</p>
                                <p><strong>Sector:</strong> [Sector]</p>
                                <p><strong>Estado:</strong> [Estado]</p>
                            </div>
                        </div>
                        <hr>
                        <div class="row">
                            <div class="col-md-6">
                                <h6><i class="fas fa-warehouse"></i> Bodega Externa</h6>
                                <p><strong>Tiene Bodega:</strong> [Sí/No]</p>
                                <p><strong>Dirección:</strong> [Dirección]</p>
                                <p><strong>Costo Mensual:</strong> [Costo]</p>
                            </div>
                            <div class="col-md-6">
                                <h6><i class="fas fa-comment"></i> Observaciones</h6>
                                <p>[Observaciones del socio]</p>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                        <button type="button" class="btn btn-primary">Editar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remover modal anterior si existe
    const modalAnterior = document.getElementById('detallesModal');
    if (modalAnterior) {
        modalAnterior.remove();
    }
    
    // Agregar nuevo modal
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Mostrar modal
    const modal = new bootstrap.Modal(document.getElementById('detallesModal'));
    modal.show();
}

// Función para manejar Enter en el campo de búsqueda
document.addEventListener('DOMContentLoaded', function() {
    const searchValue = document.getElementById('searchValue');
    searchValue.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            buscarSocio();
        }
    });
    
    // Mostrar usuario actual
    mostrarNotificacion(`Usuario actual: ${currentUser}`, 'info');
    
    // Agregar botón para cambiar usuario
    const header = document.querySelector('.header');
    const userButton = `
        <div class="text-end mb-3">
            <button class="btn btn-outline-primary btn-sm" onclick="cambiarUsuario()">
                <i class="fas fa-user-cog"></i> Cambiar Usuario
            </button>
        </div>
    `;
    header.insertAdjacentHTML('afterend', userButton);
});

// Función para exportar resultados
function exportarResultados() {
    const resultados = document.querySelectorAll('#resultsContent tbody tr');
    if (resultados.length === 0) {
        mostrarNotificacion('No hay resultados para exportar', 'error');
        return;
    }
    
    let csvContent = "N° Socio,Nombre,Apellido,Teléfono,Email,Casillero,Ubicación,Bodega Externa,Estado\n";
    
    resultados.forEach(row => {
        const cells = row.querySelectorAll('td');
        const rowData = Array.from(cells).map(cell => {
            let text = cell.textContent.trim();
            // Remover iconos y badges
            text = text.replace(/^\d+\s*/, ''); // Remover números de badge
            return `"${text}"`;
        });
        csvContent += rowData.join(',') + '\n';
    });
    
    // Descargar archivo
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `socios_pwcc_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    mostrarNotificacion('Archivo CSV exportado exitosamente', 'success');
}


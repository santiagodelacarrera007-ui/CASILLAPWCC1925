<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Configuración por entorno (para hosting)
// Puedes definir estas variables en el panel del hosting o archivo .htaccess
$ENV_API_KEY = getenv('API_KEY') ?: '';
$ENV_DB_USER = getenv('DB_USER') ?: '';
$ENV_DB_PASSWORD = getenv('DB_PASSWORD') ?: '';

// Carga opcional de secretos desde archivo (para hostings sin variables de entorno)
// Crea un archivo secrets.php con:
// <?php $SECRETS = ['API_KEY'=>'...', 'DB_USER'=>'...', 'DB_PASSWORD'=>'...'];
// y súbelo al servidor (no lo subas a repositorios públicos)
if (file_exists(__DIR__ . '/secrets.php')) {
    include __DIR__ . '/secrets.php';
    if (isset($SECRETS) && is_array($SECRETS)) {
        if (empty($ENV_API_KEY) && !empty($SECRETS['API_KEY'])) $ENV_API_KEY = $SECRETS['API_KEY'];
        if (empty($ENV_DB_USER) && !empty($SECRETS['DB_USER'])) $ENV_DB_USER = $SECRETS['DB_USER'];
        if (empty($ENV_DB_PASSWORD) && !empty($SECRETS['DB_PASSWORD'])) $ENV_DB_PASSWORD = $SECRETS['DB_PASSWORD'];
    }
}

// Configuración de la base de datos
$config = [
    'host' => getenv('DATABASE_URL') ? parse_url(getenv('DATABASE_URL'), PHP_URL_HOST) : 'localhost',
    'port' => getenv('DATABASE_URL') ? parse_url(getenv('DATABASE_URL'), PHP_URL_PORT) : '5432',
    'dbname' => getenv('DATABASE_URL') ? ltrim(parse_url(getenv('DATABASE_URL'), PHP_URL_PATH), '/') : 'pwcc_database',
    'user' => getenv('DATABASE_URL') ? parse_url(getenv('DATABASE_URL'), PHP_URL_USER) : '',
    'password' => getenv('DATABASE_URL') ? parse_url(getenv('DATABASE_URL'), PHP_URL_PASS) : '',
    'charset' => 'utf8'
];

// Usuarios permitidos
$usuarios = [
    'Casillapwcc1925' => 'Pwcc1925',
    'Martinrojaspwcc' => 'Pwcc1925'
];

// Función para conectar a la base de datos
function conectarDB($usuario, $password) {
    global $config;
    global $ENV_DB_USER, $ENV_DB_PASSWORD;
    
    // Detectar si es PostgreSQL (Railway) o MySQL (local)
    $isPostgres = !empty($config['port']) && $config['port'] == '5432';
    
    if ($isPostgres) {
        $dsn = "pgsql:host={$config['host']};port={$config['port']};dbname={$config['dbname']}";
        $dbUser = $config['user'];
        $dbPassword = $config['password'];
    } else {
        $dsn = "mysql:host={$config['host']};dbname={$config['dbname']};charset={$config['charset']}";
        // Si existen credenciales de entorno, se usan en lugar de las provistas por el cliente
        $dbUser = !empty($ENV_DB_USER) ? $ENV_DB_USER : $usuario;
        $dbPassword = !empty($ENV_DB_PASSWORD) ? $ENV_DB_PASSWORD : $password;
    }
    
    try {
        $pdo = new PDO($dsn, $dbUser, $dbPassword, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]);
        return $pdo;
    } catch (PDOException $e) {
        throw new Exception("Error de conexión: " . $e->getMessage());
    }
}

// Obtener API key del request
function obtenerApiKey() {
    // Header estándar
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    if (isset($headers['X-API-Key'])) {
        return $headers['X-API-Key'];
    }
    // Alternativa por querystring
    if (isset($_GET['api_key'])) {
        return $_GET['api_key'];
    }
    if (isset($_POST['api_key'])) {
        return $_POST['api_key'];
    }
    return '';
}

// Función para autenticar usuario
function autenticarUsuario($usuario, $password) {
    global $usuarios;
    return isset($usuarios[$usuario]) && $usuarios[$usuario] === $password;
}

// Función para buscar por número de socio
function buscarPorNumeroSocio($pdo, $numero) {
    $sql = "
        SELECT 
            s.numero_socio,
            s.nombre,
            s.apellido,
            s.telefono,
            s.email,
            s.estado,
            e.numero_casillero,
            u.edificio,
            u.piso,
            u.sector,
            b.tiene_bodega_externa,
            b.direccion_bodega,
            b.costo_mensual
        FROM info_socios s
        LEFT JOIN elementos e ON s.numero_socio = e.numero_socio
        LEFT JOIN ubicacion u ON s.numero_socio = u.numero_socio
        LEFT JOIN bodega_externa b ON s.numero_socio = b.numero_socio
        WHERE s.numero_socio LIKE :numero
        ORDER BY s.numero_socio
    ";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['numero' => "%$numero%"]);
    return $stmt->fetchAll();
}

// Función para buscar por nombre
function buscarPorNombre($pdo, $nombre) {
    $sql = "
        SELECT 
            s.numero_socio,
            s.nombre,
            s.apellido,
            s.telefono,
            s.email,
            s.estado,
            e.numero_casillero,
            u.edificio,
            u.piso,
            u.sector,
            b.tiene_bodega_externa,
            b.direccion_bodega,
            b.costo_mensual
        FROM info_socios s
        LEFT JOIN elementos e ON s.numero_socio = e.numero_socio
        LEFT JOIN ubicacion u ON s.numero_socio = u.numero_socio
        LEFT JOIN bodega_externa b ON s.numero_socio = b.numero_socio
        WHERE s.nombre LIKE :nombre
        ORDER BY s.nombre, s.apellido
    ";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['nombre' => "%$nombre%"]);
    return $stmt->fetchAll();
}

// Función para buscar por apellido
function buscarPorApellido($pdo, $apellido) {
    $sql = "
        SELECT 
            s.numero_socio,
            s.nombre,
            s.apellido,
            s.telefono,
            s.email,
            s.estado,
            e.numero_casillero,
            u.edificio,
            u.piso,
            u.sector,
            b.tiene_bodega_externa,
            b.direccion_bodega,
            b.costo_mensual
        FROM info_socios s
        LEFT JOIN elementos e ON s.numero_socio = e.numero_socio
        LEFT JOIN ubicacion u ON s.numero_socio = u.numero_socio
        LEFT JOIN bodega_externa b ON s.numero_socio = b.numero_socio
        WHERE s.apellido LIKE :apellido
        ORDER BY s.apellido, s.nombre
    ";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['apellido' => "%$apellido%"]);
    return $stmt->fetchAll();
}

// Función para buscar por casillero
function buscarPorCasillero($pdo, $casillero) {
    $sql = "
        SELECT 
            s.numero_socio,
            s.nombre,
            s.apellido,
            s.telefono,
            s.email,
            s.estado,
            e.numero_casillero,
            u.edificio,
            u.piso,
            u.sector,
            b.tiene_bodega_externa,
            b.direccion_bodega,
            b.costo_mensual
        FROM info_socios s
        LEFT JOIN elementos e ON s.numero_socio = e.numero_socio
        LEFT JOIN ubicacion u ON s.numero_socio = u.numero_socio
        LEFT JOIN bodega_externa b ON s.numero_socio = b.numero_socio
        WHERE e.numero_casillero LIKE :casillero
        ORDER BY e.numero_casillero
    ";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['casillero' => "%$casillero%"]);
    return $stmt->fetchAll();
}

// Función para obtener todos los socios
function obtenerTodosLosSocios($pdo) {
    $sql = "
        SELECT 
            s.numero_socio,
            s.nombre,
            s.apellido,
            s.telefono,
            s.email,
            s.estado,
            e.numero_casillero,
            u.edificio,
            u.piso,
            u.sector,
            b.tiene_bodega_externa,
            b.direccion_bodega,
            b.costo_mensual
        FROM info_socios s
        LEFT JOIN elementos e ON s.numero_socio = e.numero_socio
        LEFT JOIN ubicacion u ON s.numero_socio = u.numero_socio
        LEFT JOIN bodega_externa b ON s.numero_socio = b.numero_socio
        ORDER BY s.numero_socio
    ";
    
    $stmt = $pdo->query($sql);
    return $stmt->fetchAll();
}

// Función para obtener detalles completos de un socio
function obtenerDetallesSocio($pdo, $numeroSocio) {
    $sql = "
        SELECT 
            s.*,
            e.numero_casillero,
            e.tipo_elemento,
            e.estado_elemento,
            e.fecha_asignacion,
            e.fecha_vencimiento,
            u.edificio,
            u.piso,
            u.sector,
            u.coordenadas,
            u.notas_ubicacion,
            b.tiene_bodega_externa,
            b.direccion_bodega,
            b.contacto_bodega,
            b.telefono_bodega,
            b.fecha_contrato,
            b.fecha_vencimiento_contrato,
            b.costo_mensual,
            b.notas_bodega
        FROM info_socios s
        LEFT JOIN elementos e ON s.numero_socio = e.numero_socio
        LEFT JOIN ubicacion u ON s.numero_socio = u.numero_socio
        LEFT JOIN bodega_externa b ON s.numero_socio = b.numero_socio
        WHERE s.numero_socio = :numero_socio
    ";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute(['numero_socio' => $numeroSocio]);
    $socio = $stmt->fetch();
    
    if ($socio) {
        // Obtener observaciones
        $sqlObs = "SELECT * FROM observaciones WHERE numero_socio = :numero_socio ORDER BY fecha_observacion DESC";
        $stmtObs = $pdo->prepare($sqlObs);
        $stmtObs->execute(['numero_socio' => $numeroSocio]);
        $socio['observaciones'] = $stmtObs->fetchAll();
    }
    
    return $socio;
}

// Manejar la petición
try {
    $method = $_SERVER['REQUEST_METHOD'];
    
    if ($method === 'OPTIONS') {
        exit(0);
    }
    
    // Obtener parámetros
    $usuario = $_GET['usuario'] ?? $_POST['usuario'] ?? '';
    $password = $_GET['password'] ?? $_POST['password'] ?? '';
    $tipo = $_GET['tipo'] ?? $_POST['tipo'] ?? '';
    $valor = $_GET['valor'] ?? $_POST['valor'] ?? '';
    $apiKey = obtenerApiKey();
    
    // Autenticación
    // Prioriza API key si está configurada en el entorno
    $autenticado = false;
    if (!empty($ENV_API_KEY)) {
        if (hash_equals($ENV_API_KEY, $apiKey)) {
            $autenticado = true;
        } else {
            throw new Exception('API key inválida');
        }
    } else {
        // Fallback: autenticar por usuario/contraseña si no hay API key en el servidor
        if (!autenticarUsuario($usuario, $password)) {
            throw new Exception('Usuario o contraseña incorrectos');
        }
        $autenticado = true;
    }
    
    // Conectar a la base de datos
    $pdo = conectarDB($usuario, $password);
    
    // Ejecutar consulta según el tipo
    $resultados = [];
    
    switch ($tipo) {
        case 'numero_socio':
            $resultados = buscarPorNumeroSocio($pdo, $valor);
            break;
        case 'nombre':
            $resultados = buscarPorNombre($pdo, $valor);
            break;
        case 'apellido':
            $resultados = buscarPorApellido($pdo, $valor);
            break;
        case 'casillero':
            $resultados = buscarPorCasillero($pdo, $valor);
            break;
        case 'todos':
            $resultados = obtenerTodosLosSocios($pdo);
            break;
        case 'detalles':
            $resultados = obtenerDetallesSocio($pdo, $valor);
            break;
        default:
            throw new Exception('Tipo de consulta no válido');
    }
    
    // Respuesta exitosa
    echo json_encode([
        'success' => true,
        'data' => $resultados,
        'count' => is_array($resultados) ? count($resultados) : 1,
        'usuario' => $usuario,
        'timestamp' => date('Y-m-d H:i:s')
    ]);
    
} catch (Exception $e) {
    // Respuesta de error
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'timestamp' => date('Y-m-d H:i:s')
    ]);
}
?>


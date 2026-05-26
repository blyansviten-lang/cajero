/**
 * MÓDULO DE AUTENTICACIÓN
 * =======================
 * Gestiona login, registro y validación de usuarios
 * 
 * Este módulo es responsable de:
 * - Registrar nuevos usuarios
 * - Validar credenciales en login
 * - Mantener la sesión activa
 * - Cerrar sesión
 */

const Auth = {
    // Usuario actualmente autenticado (null si no hay sesión)
    currentUser: null,

    /**
     * REGISTRO: Crear una nueva cuenta
     * 
     * @param {string} username - Nombre de usuario (mín. 3 caracteres)
     * @param {string} password - Contraseña (mín. 6 caracteres)
     * @returns {Object} { success: boolean, message: string, user: Object }
     */
    register(username, password) {
        // Validación 1: Username requerido
        if (!username || username.trim().length === 0) {
            return {
                success: false,
                message: 'El usuario es requerido'
            };
        }

        // Validación 2: Username mínimo 3 caracteres
        if (username.trim().length < 3) {
            return {
                success: false,
                message: 'El usuario debe tener mínimo 3 caracteres'
            };
        }

        // Validación 3: Password requerida
        if (!password || password.length === 0) {
            return {
                success: false,
                message: 'La contraseña es requerida'
            };
        }

        // Validación 4: Password mínimo 6 caracteres
        if (password.length < 6) {
            return {
                success: false,
                message: 'La contraseña debe tener mínimo 6 caracteres'
            };
        }

        // Validación 5: Verificar que el usuario no exista
        const existingUser = Storage.getUserByUsername(username.trim());
        if (existingUser) {
            return {
                success: false,
                message: 'El usuario ya existe'
            };
        }

        // Crear nuevo usuario
        const newUser = {
            id: this.generateUserId(),
            username: username.trim(),
            password: password, // En producción, esto debería estar hasheado
            balance: 0,
            createdAt: new Date().toISOString()
        };

        // Guardar en storage
        Storage.saveUser(newUser);

        // Iniciar sesión automáticamente
        this.currentUser = newUser;

        return {
            success: true,
            message: 'Cuenta creada exitosamente',
            user: newUser
        };
    },

    /**
     * LOGIN: Iniciar sesión con credenciales
     * 
     * @param {string} username - Nombre de usuario
     * @param {string} password - Contraseña
     * @returns {Object} { success: boolean, message: string, user: Object }
     */
    login(username, password) {
        // Validación 1: Username requerido
        if (!username || username.trim().length === 0) {
            return {
                success: false,
                message: 'El usuario es requerido'
            };
        }

        // Validación 2: Password requerida
        if (!password || password.length === 0) {
            return {
                success: false,
                message: 'La contraseña es requerida'
            };
        }

        // Buscar usuario
        const user = Storage.getUserByUsername(username.trim());

        // Validación 3: Usuario existe
        if (!user) {
            return {
                success: false,
                message: 'Usuario o contraseña incorrectos'
            };
        }

        // Validación 4: Contraseña correcta
        if (user.password !== password) {
            return {
                success: false,
                message: 'Usuario o contraseña incorrectos'
            };
        }

        // Iniciar sesión
        this.currentUser = user;

        return {
            success: true,
            message: 'Sesión iniciada correctamente',
            user: user
        };
    },

    /**
     * LOGOUT: Cerrar sesión
     */
    logout() {
        this.currentUser = null;
    },

    /**
     * Obtener usuario actualmente autenticado
     */
    getCurrentUser() {
        return this.currentUser;
    },

    /**
     * Verificar si hay sesión activa
     */
    isAuthenticated() {
        return this.currentUser !== null;
    },

    /**
     * HELPER: Generar un ID único para nuevo usuario
     */
    generateUserId() {
        return 'USR_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    }
};

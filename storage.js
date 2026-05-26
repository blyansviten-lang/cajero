/**
 * MÓDULO DE ALMACENAMIENTO
 * ========================
 * Gestiona la persistencia de datos en localStorage
 * 
 * Este módulo es responsable de:
 * - Guardar usuarios registrados
 * - Guardar transacciones
 * - Recuperar datos almacenados
 */

const Storage = {
    // Claves del localStorage
    KEYS: {
        USERS: 'cajero_users',
        TRANSACTIONS: 'cajero_transactions'
    },

    /**
     * USUARIOS
     */

    // Obtener todos los usuarios registrados
    getUsers() {
        const users = localStorage.getItem(this.KEYS.USERS);
        return users ? JSON.parse(users) : [];
    },

    // Guardar un nuevo usuario
    saveUser(user) {
        const users = this.getUsers();
        users.push(user);
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
    },

    // Buscar un usuario por nombre de usuario
    getUserByUsername(username) {
        const users = this.getUsers();
        return users.find(u => u.username === username);
    },

    // Actualizar datos de un usuario (saldo, etc)
    updateUser(username, updatedData) {
        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.username === username);
        if (userIndex !== -1) {
            users[userIndex] = { ...users[userIndex], ...updatedData };
            localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
            return users[userIndex];
        }
        return null;
    },

    /**
     * TRANSACCIONES
     */

    // Obtener todas las transacciones
    getTransactions() {
        const transactions = localStorage.getItem(this.KEYS.TRANSACTIONS);
        return transactions ? JSON.parse(transactions) : [];
    },

    // Guardar una nueva transacción
    saveTransaction(transaction) {
        const transactions = this.getTransactions();
        transactions.push(transaction);
        localStorage.setItem(this.KEYS.TRANSACTIONS, JSON.stringify(transactions));
    },

    // Obtener transacciones de un usuario específico
    getUserTransactions(username) {
        const transactions = this.getTransactions();
        return transactions.filter(t => t.username === username);
    },

    /**
     * INICIALIZACIÓN
     * Crea usuarios y transacciones de prueba si es la primera ejecución
     */
    initialize() {
        // Verificar si ya hay datos
        if (this.getUsers().length > 0) {
            return; // Ya está inicializado
        }

        // Crear usuarios de ejemplo
        const demoUsers = [
            {
                id: '001',
                username: 'demo',
                password: 'demo123',
                balance: 500000,
                createdAt: new Date().toISOString()
            }
        ];

        // Guardar usuarios iniciales
        demoUsers.forEach(user => this.saveUser(user));

        // Crear transacciones de ejemplo
        const demoTransactions = [
            {
                id: 'txn_001',
                username: 'demo',
                type: 'deposit',
                amount: 500000,
                description: 'Consignación inicial',
                balance: 500000,
                timestamp: new Date().toISOString()
            }
        ];

        // Guardar transacciones iniciales
        demoTransactions.forEach(txn => this.saveTransaction(txn));
    }
};

// Inicializar localStorage al cargar
Storage.initialize();

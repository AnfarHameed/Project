const auth = {
    // Default users to initialize with if DB is empty
    defaultUsers: [
        { email: 'admin@luxe.com', password: 'admin', name: 'Admin User', role: 'admin' },
        { email: 'user@luxe.com', password: 'user', name: 'John Doe', role: 'user' },
        { email: 'shibin@pat.properties', password: 'user123', name: 'Muhammed Shibin', role: 'user' },
        { email: 'anfar@pat.properties', password: 'user123', name: 'Anfar', role: 'user' }
    ],

    // Helper to get users from LocalStorage
    getUsersDB: function () {
        const db = localStorage.getItem('pat_users_db');
        if (!db) {
            // Initialize with defaults
            localStorage.setItem('pat_users_db', JSON.stringify(this.defaultUsers));
            return this.defaultUsers;
        }
        return JSON.parse(db);
    },

    getCurrentUser: function () {
        const userStr = localStorage.getItem('luxe_user');
        if (!userStr) return null;
        try {
            return JSON.parse(userStr);
        } catch (e) {
            console.error('Error parsing user data:', e);
            localStorage.removeItem('luxe_user'); // Clear corrupted data
            return null;
        }
    },

    login: function (email, password) {
        const users = this.getUsersDB();
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            localStorage.setItem('luxe_user', JSON.stringify(user));
            return { success: true, user };
        }
        return { success: false, message: 'Invalid credentials' };
    },

    logout: function () {
        localStorage.removeItem('luxe_user');
        window.location.reload();
    },

    register: function (name, email, password) {
        const users = this.getUsersDB();

        // Check if user exists
        if (users.find(u => u.email === email)) {
            return { success: false, message: 'User already exists with this email.' };
        }

        const newUser = { name, email, password, role: 'user' };
        users.push(newUser);

        // Save to DB
        localStorage.setItem('pat_users_db', JSON.stringify(users));

        // Auto login
        localStorage.setItem('luxe_user', JSON.stringify(newUser));

        return { success: true, user: newUser };
    },

    updateProfile: function (name, email, imageBase64) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return { success: false, message: 'User not logged in' };

        const users = this.getUsersDB();
        const userIndex = users.findIndex(u => u.email === currentUser.email);

        if (userIndex !== -1) {
            // Update in DB
            users[userIndex].name = name;
            users[userIndex].email = email;
            if (imageBase64) users[userIndex].image = imageBase64; // Update image if provided

            localStorage.setItem('pat_users_db', JSON.stringify(users));

            // Update session
            currentUser.name = name;
            currentUser.email = email;
            if (imageBase64) currentUser.image = imageBase64;

            localStorage.setItem('luxe_user', JSON.stringify(currentUser));

            return { success: true, user: currentUser };
        }
        return { success: false, message: 'User record not found' };
    }
};

const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const adminEmail = 'unitrade.decnoc@gmail.com';
const adminPassword = 'Unitrade.NexusCoders00005';
const usersFilePath = path.join(__dirname, 'users.json');

// Create admin user
const createAdmin = async () => {
    try {
        // Load existing users
        let users = [];
        if (fs.existsSync(usersFilePath)) {
            const usersData = fs.readFileSync(usersFilePath, 'utf8');
            users = JSON.parse(usersData);
        }

        // Check if admin already exists
        const existingAdmin = users.find(user => user.email === adminEmail);
        if (existingAdmin) {
            console.log('Admin account already exists');
            return;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(adminPassword, salt);

        // Create admin user
        const admin = {
            id: Date.now().toString(),
            email: adminEmail,
            password: hashedPassword,
            firstName: 'Admin',
            lastName: 'User',
            role: 'admin',
            verified: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // Add admin to users array
        users.push(admin);

        // Save users to file
        fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
        console.log('Admin account created successfully');
    } catch (error) {
        console.error('Error creating admin account:', error);
    }
};

createAdmin();

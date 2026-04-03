// database.js - MongoDB Connection
const mongoose = require('mongoose');

// MongoDB Connection Function
const connectDB = async () => {
    try {
        // Connection options
        const options = {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 30000,
            socketTimeoutMS: 45000,
            connectTimeoutMS: 30000,
            family: 4
        };
        
        console.log('🔄 Connecting to MongoDB...');
        
        // Local MongoDB connection (using 127.0.0.1 instead of localhost for better compatibility)
        const conn = await mongoose.connect('mongodb://127.0.0.1:27017/mobtech', options);
        
        console.log(`✅ MongoDB Connected Successfully!`);
        console.log(`📀 Host: ${conn.connection.host}:${conn.connection.port}`);
        console.log(`🗄️ Database: ${conn.connection.name}`);
        
        // Handle connection events
        mongoose.connection.on('error', (err) => {
            console.error('❌ MongoDB connection error:', err.message);
        });
        
        mongoose.connection.on('disconnected', () => {
            console.log('⚠️ MongoDB disconnected. Attempting to reconnect...');
            setTimeout(() => connectDB(), 5000);
        });
        
        mongoose.connection.on('reconnected', () => {
            console.log('✅ MongoDB reconnected successfully!');
        });
        
        // Graceful shutdown
        process.on('SIGINT', async () => {
            await mongoose.connection.close();
            console.log('MongoDB connection closed through app termination');
            process.exit(0);
        });
        
        return conn;
        
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        console.log('💡 Make sure MongoDB is installed and running!');
        console.log('📝 To start MongoDB:');
        console.log('   - Windows: "net start MongoDB" or run mongod.exe');
        console.log('   - Mac/Linux: "sudo systemctl start mongod" or "mongod"');
        throw error;
    }
};

module.exports = connectDB;
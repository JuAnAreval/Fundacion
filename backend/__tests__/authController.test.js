import { jest } from '@jest/globals';
import { login, register } from '../controllers/authController.js';
import { db } from '../index.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Mock de dependencias
jest.mock('../index.js');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');
jest.mock('dotenv', () => ({
    config: jest.fn()
}));

describe('Auth Controller', () => {
    let mockReq, mockRes;

    beforeEach(() => {
        mockReq = {
            body: {}
        };
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        jest.clearAllMocks();
        process.env.JWT_SECRET = 'test-secret';
    });

    describe('login', () => {
        it('debería hacer login exitosamente con credenciales correctas', async () => {
            const mockUser = {
                id_usuario: 1,
                nombre: 'Juan',
                correo: 'juan@example.com',
                rol: 'adoptante',
                id_fundacion: null,
                contrasena: 'hashedpassword'
            };

            db.execute.mockResolvedValue([[mockUser]]);
            bcrypt.compare.mockResolvedValue(true);
            jwt.sign.mockReturnValue('mock-token');

            mockReq.body = { correo: 'juan@example.com', contrasena: 'password123' };

            await login(mockReq, mockRes);

            expect(db.execute).toHaveBeenCalledWith("SELECT * FROM usuarios WHERE correo = ?", ['juan@example.com']);
            expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedpassword');
            expect(jwt.sign).toHaveBeenCalledWith(
                { id_usuario: 1, rol: 'adoptante', id_fundacion: null },
                'test-secret',
                { expiresIn: "8h" }
            );
            expect(mockRes.json).toHaveBeenCalledWith({
                token: 'mock-token',
                usuario: { id_usuario: 1, nombre: 'Juan', rol: 'adoptante', id_fundacion: null }
            });
        });

        it('debería retornar error 404 si el usuario no existe', async () => {
            db.execute.mockResolvedValue([[]]);

            mockReq.body = { correo: 'nonexistent@example.com', contrasena: 'password123' };

            await login(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Usuario no encontrado" });
        });

        it('debería retornar error 401 si la contraseña es incorrecta', async () => {
            const mockUser = { contrasena: 'hashedpassword' };
            db.execute.mockResolvedValue([[mockUser]]);
            bcrypt.compare.mockResolvedValue(false);

            mockReq.body = { correo: 'juan@example.com', contrasena: 'wrongpassword' };

            await login(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Contraseña incorrecta" });
        });

        it('debería retornar error 500 en caso de error de base de datos', async () => {
            db.execute.mockRejectedValue(new Error('Database error'));

            mockReq.body = { correo: 'juan@example.com', contrasena: 'password123' };

            await login(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Database error" });
        });
    });

    describe('register', () => {
        it('debería registrar un usuario exitosamente', async () => {
            bcrypt.hash.mockResolvedValue('hashedpassword');
            db.execute.mockResolvedValue([{ insertId: 1 }]);

            mockReq.body = { nombre: 'Juan', correo: 'juan@example.com', contrasena: 'password123' };

            await register(mockReq, mockRes);

            expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
            expect(db.execute).toHaveBeenCalledWith(
                "INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, 'adoptante')",
                ['Juan', 'juan@example.com', 'hashedpassword']
            );
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Usuario registrado correctamente" });
        });

        it('debería retornar error 500 en caso de error de base de datos', async () => {
            bcrypt.hash.mockResolvedValue('hashedpassword');
            db.execute.mockRejectedValue(new Error('Database error'));

            mockReq.body = { nombre: 'Juan', correo: 'juan@example.com', contrasena: 'password123' };

            await register(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Database error" });
        });
    });
});

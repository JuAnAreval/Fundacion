import { jest } from '@jest/globals';
import { authMiddleware } from '../middleware/authMiddleware.js';
import jwt from 'jsonwebtoken';

// Mock de dependencias
jest.mock('jsonwebtoken');

describe('Auth Middleware', () => {
  let mockReq, mockRes, mockNext;

  beforeEach(() => {
    mockReq = {
      headers: {}
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    mockNext = jest.fn();
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret';
  });

  it('debería permitir el acceso con un token válido', () => {
    const mockDecoded = { id_usuario: 1, rol: 'adoptante', id_fundacion: null };
    jwt.verify.mockReturnValue(mockDecoded);

    mockReq.headers.authorization = 'Bearer valid-token';

    authMiddleware(mockReq, mockRes, mockNext);

    expect(jwt.verify).toHaveBeenCalledWith('valid-token', 'test-secret');
    expect(mockReq.user).toEqual(mockDecoded);
    expect(mockNext).toHaveBeenCalled();
  });

  it('debería retornar error 401 si no se proporciona token', () => {
    authMiddleware(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ message: "No se proporcionó token" });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('debería retornar error 401 si el header authorization no tiene el formato correcto', () => {
    mockReq.headers.authorization = 'InvalidFormat';

    authMiddleware(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(401);
    expect(mockRes.json).toHaveBeenCalledWith({ message: "No se proporcionó token" });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('debería retornar error 403 si el token es inválido', () => {
    jwt.verify.mockImplementation(() => {
      throw new Error('Token inválido');
    });

    mockReq.headers.authorization = 'Bearer invalid-token';

    authMiddleware(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockRes.json).toHaveBeenCalledWith({ message: "Token inválido o expirado" });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('debería retornar error 403 si el token ha expirado', () => {
    jwt.verify.mockImplementation(() => {
      throw new jwt.TokenExpiredError('Token expired', new Date());
    });

    mockReq.headers.authorization = 'Bearer expired-token';

    authMiddleware(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(403);
    expect(mockRes.json).toHaveBeenCalledWith({ message: "Token inválido o expirado" });
    expect(mockNext).not.toHaveBeenCalled();
  });
});

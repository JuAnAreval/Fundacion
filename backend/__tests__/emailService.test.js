import { jest } from '@jest/globals';

// Mock de nodemailer antes de importar el módulo
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({
    sendMail: jest.fn()
  }))
}));

import { enviarEmailSolicitudAprobada } from '../utils/emailService.js';

describe('Email Service', () => {
  let mockTransporter;

  beforeEach(() => {
    mockTransporter = {
      sendMail: jest.fn()
    };
    // Mock the createTransport to return our mock transporter
    const nodemailer = require('nodemailer');
    nodemailer.createTransport.mockReturnValue(mockTransporter);
    jest.clearAllMocks();
    process.env.EMAIL_USER = 'test@example.com';
  });

  describe('enviarEmailSolicitudAprobada', () => {
    it('debería enviar email exitosamente', async () => {
      const mockInfo = { messageId: '12345' };
      mockTransporter.sendMail.mockResolvedValue(mockInfo);

      const result = await enviarEmailSolicitudAprobada(
        'usuario@example.com',
        'Juan Pérez',
        'Firulais',
        'Fundación Animales'
      );

      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: 'test@example.com',
        to: 'usuario@example.com',
        subject: '¡Felicitaciones! Tu solicitud de adopción ha sido aprobada',
        html: expect.stringContaining('¡Felicitaciones Juan Pérez!')
      });
      expect(result).toEqual({ success: true, messageId: '12345' });
    });

    it('debería retornar error si falla el envío', async () => {
      const mockError = new Error('Error de envío');
      mockTransporter.sendMail.mockRejectedValue(mockError);

      const result = await enviarEmailSolicitudAprobada(
        'usuario@example.com',
        'Juan Pérez',
        'Firulais',
        'Fundación Animales'
      );

      expect(result).toEqual({ success: false, error: 'Error de envío' });
    });

    it('debería incluir toda la información necesaria en el email', async () => {
      const mockInfo = { messageId: '12345' };
      mockTransporter.sendMail.mockResolvedValue(mockInfo);

      await enviarEmailSolicitudAprobada(
        'usuario@example.com',
        'Juan Pérez',
        'Firulais',
        'Fundación Animales'
      );

      const callArgs = mockTransporter.sendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('Juan Pérez');
      expect(callArgs.html).toContain('Firulais');
      expect(callArgs.html).toContain('Fundación Animales');
      expect(callArgs.html).toContain('cedula de ciudadania');
      expect(callArgs.html).toContain('hogar para recibir a la mascota');
    });
  });
});

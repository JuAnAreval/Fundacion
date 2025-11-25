import { jest } from '@jest/globals';
import {
    getMascotasByFundacion,
    crearMascota,
    actualizarMascota,
    eliminarMascota
} from '../controllers/mascotaController.js';
import { db } from '../index.js';

// Mock de la base de datos
jest.mock('../index.js');

describe('Mascota Controller', () => {
    let mockReq, mockRes;

    beforeEach(() => {
        mockReq = {
            params: {},
            body: {},
            user: { id_fundacion: 1 }
        };
        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        jest.clearAllMocks();
    });

    describe('getMascotasByFundacion', () => {
        it('debería retornar mascotas de una fundación exitosamente', async () => {
            const mockMascotas = [
                { id_mascota: 1, nombre: 'Firulais', especie: 'Perro', edad: 3, estado: 'disponible' }
            ];
            db.execute.mockResolvedValue([mockMascotas]);

            mockReq.params.id = '1';

            await getMascotasByFundacion(mockReq, mockRes);

            expect(db.execute).toHaveBeenCalledWith(
                "SELECT id_mascota, nombre, especie, edad, estado, estado_salud, foto FROM mascotas WHERE id_fundacion = ?",
                ['1']
            );
            expect(mockRes.json).toHaveBeenCalledWith(mockMascotas);
        });

        it('debería retornar error 400 si no se proporciona ID de fundación', async () => {
            await getMascotasByFundacion(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "ID de fundación requerido" });
        });

        it('debería retornar error 500 en caso de error de base de datos', async () => {
            db.execute.mockRejectedValue(new Error('Database error'));
            mockReq.params.id = '1';

            await getMascotasByFundacion(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Error al obtener las mascotas" });
        });
    });

    describe('crearMascota', () => {
        it('debería crear una mascota exitosamente', async () => {
            db.execute.mockResolvedValue([{ insertId: 1 }]);
            mockReq.body = {
                nombre: 'Max',
                especie: 'Gato',
                edad: 2,
                id_fundacion: 1
            };

            await crearMascota(mockReq, mockRes);

            expect(db.execute).toHaveBeenCalledWith(
                "INSERT INTO mascotas (nombre, especie, edad, estado, estado_salud, id_fundacion, foto) VALUES (?, ?, ?, ?, ?, ?, ?)",
                ['Max', 'Gato', 2, 'disponible', undefined, 1, '']
            );
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Mascota registrada correctamente" });
        });

        it('debería retornar error 400 si faltan datos obligatorios', async () => {
            mockReq.body = { nombre: 'Max' }; // Falta especie e id_fundacion

            await crearMascota(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Faltan datos obligatorios" });
        });

        it('debería retornar error 500 en caso de error de base de datos', async () => {
            db.execute.mockRejectedValue(new Error('Database error'));
            mockReq.body = {
                nombre: 'Max',
                especie: 'Gato',
                edad: 2,
                id_fundacion: 1
            };

            await crearMascota(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Error al registrar la mascota" });
        });
    });

    describe('actualizarMascota', () => {
        it('debería actualizar una mascota exitosamente', async () => {
            const mockMascota = [{ id_fundacion: 1 }];
            db.execute
                .mockResolvedValueOnce([mockMascota]) // Para verificar propiedad
                .mockResolvedValueOnce([]); // Para la actualización

            mockReq.params.id = '1';
            mockReq.body = {
                nombre: 'Max Updated',
                especie: 'Gato',
                edad: 3
            };

            await actualizarMascota(mockReq, mockRes);

            expect(db.execute).toHaveBeenCalledWith(
                "UPDATE mascotas SET nombre = ?, especie = ?, edad = ?, estado = ?, estado_salud = ?, foto = ? WHERE id_mascota = ?",
                ['Max Updated', 'Gato', 3, undefined, undefined, '', '1']
            );
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Mascota actualizada correctamente" });
        });

        it('debería retornar error 403 si el usuario no tiene permisos', async () => {
            const mockMascota = [{ id_fundacion: 2 }]; // Diferente fundación
            db.execute.mockResolvedValue([mockMascota]);

            mockReq.params.id = '1';
            mockReq.user.id_fundacion = 1;

            await actualizarMascota(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "No tienes permisos para editar esta mascota" });
        });

        it('debería retornar error 404 si la mascota no existe', async () => {
            db.execute.mockResolvedValue([[]]);

            mockReq.params.id = '1';

            await actualizarMascota(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Mascota no encontrada" });
        });
    });

    describe('eliminarMascota', () => {
        it('debería eliminar una mascota exitosamente', async () => {
            const mockMascota = [{ id_fundacion: 1 }];
            db.execute
                .mockResolvedValueOnce([mockMascota]) // Para verificar propiedad
                .mockResolvedValueOnce([]); // Para la eliminación

            mockReq.params.id = '1';

            await eliminarMascota(mockReq, mockRes);

            expect(db.execute).toHaveBeenCalledWith("DELETE FROM mascotas WHERE id_mascota = ?", ['1']);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "Mascota eliminada correctamente" });
        });

        it('debería retornar error 403 si el usuario no tiene permisos', async () => {
            const mockMascota = [{ id_fundacion: 2 }];
            db.execute.mockResolvedValue([mockMascota]);

            mockReq.params.id = '1';
            mockReq.user.id_fundacion = 1;

            await eliminarMascota(mockReq, mockRes);

            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({ msg: "No tienes permisos para eliminar esta mascota" });
        });
    });
});

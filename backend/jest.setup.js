// Mock de la base de datos
jest.mock('./index.js', () => ({
  db: {
    execute: jest.fn()
  }
}));

// Mock de dotenv
jest.mock('dotenv', () => ({
  config: jest.fn()
}));

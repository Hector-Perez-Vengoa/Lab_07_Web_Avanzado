import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import cors from "cors";
import mongoose from 'mongoose';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/users.routes.js';
import seedRoles from './utils/seedRoles.js';
import seedAdmin from './utils/seedAdmin.js';
dotenv.config();

const app = express();

// Habilitar CORS para todos
app.use(cors());

app.use(express.json());

// Configurar EJS como motor de vistas
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Rutas de vistas (render)
app.get('/signin', (req, res) => res.render('auth/signin', { title: 'Iniciar sesión' }));
app.get('/signup', (req, res) => res.render('auth/signup', { title: 'Registrarse' }));
app.get('/dashboard', (req, res) => res.render('dashboard/user', { title: 'Dashboard' }));
app.get('/admin', (req, res) => res.render('dashboard/admin', { title: 'Admin' }));
app.get('/403', (req, res) => res.render('errors/403', { title: 'Acceso denegado' }));
app.get('/profile', (req, res) => res.render('profile/index', { title: 'Mi cuenta' }));

// Validar estado del servidor
app.get('/health', (req, res) => res.status(200).json({ ok: true }));

// Manejador global de errores
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || 'Error interno del servidor' });
});

// 404 para vistas (solo HTML). Si la petición acepta JSON, dejamos que otros manejos actúen.
app.use((req, res, next) => {
    if (req.originalUrl.startsWith('/api/')) return next();
    res.status(404).render('errors/404', { title: 'No encontrada' });
});

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI, { autoIndex: true })
    .then( async () => {
        console.log('Mongo connected');
        await seedRoles();
        await seedAdmin();
        app.listen(PORT, () => console.log(`Servidor corriendo en el puerto ${PORT}`));
    })
    .catch(err => {
        console.error('Error al conectar con Mongo:', err);
        process.exit(1);
    });

const express = require('express');
const morgan = require('morgan');
const app = express();

// Middlewares
const cors = require('./middleware/cors');
const auth = require('./middleware/auth');
const notFound = require('./middleware/notFound');

// Rutas
const userRoutes = require('./routes/users');
const employeesRoutes = require('./routes/employees');

// Middleware globales
app.use(cors);
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('Pokedex'));

// Rutas públicas
app.use("/user", userRoutes);

// Rutas protegidas
app.use("/employees", auth, employeesRoutes);

// Manejo de rutas no encontradas
app.use(notFound);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});
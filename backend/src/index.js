const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const usersRouter = require('./routes/users');
const roomsRouter = require('./routes/rooms');
const authRouter = require('./routes/auth');
const seedAdmin = require('./seedAdmin');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');

dotenv.config();

const app = express();
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/rooms', roomsRouter);
const contractsRouter = require('./routes/contracts');
const monthlyBillingsRouter = require('./routes/monthlyBillings');
const expensesRouter = require('./routes/expenses');
app.use('/api/contracts', contractsRouter);
app.use('/api/monthly-billings', monthlyBillingsRouter);
app.use('/api/expenses', expensesRouter);

// Serve API docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/homerental';

mongoose.connect(MONGO_URI).then(async () => {
  console.log('Connected to MongoDB');
  await seedAdmin();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}).catch(err => {
  console.error('MongoDB connection error', err);
  process.exit(1);
});

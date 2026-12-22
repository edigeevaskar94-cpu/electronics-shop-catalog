import app from './app.js';

const PORT = process.env.PORT || 3000;

process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));

app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
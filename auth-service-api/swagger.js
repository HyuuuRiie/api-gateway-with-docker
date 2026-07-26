const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'Auth Service API',
    description: 'Dokumentasi API Auth Service',
    version: '1.0.0',
  },
  host: 'localhost:3000',
  schemes: ['http', 'https'],
  basePath: '/api',                    // sesuaikan dengan config.app.prefix
};

const outputFile = './swagger-output.json';

// Daftarkan semua file route yang ada
const endpointsFiles = [
  './src/routes.js',                    // file utama
  './src/modules/**/*.js'               // ← Ini yang penting
];

// hanya generate saja
swaggerAutogen(outputFile, endpointsFiles, doc).then((result) => {
  if (result.success) {
    console.log('Swagger JSON berhasil digenerate!');
    console.log('File dibuat di:', result.data);
  } else {
    console.error('Gagal generate Swagger:', result.message);
  }
});

/*  swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
  console.log('Swagger JSON telah digenerate!');
  require('./index');           // Jalankan app.js setelah generate
});  */
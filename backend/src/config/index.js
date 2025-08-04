module.exports = {
  port: process.env.PORT || 3001,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/travel-app',
  jwtSecret: process.env.JWT_SECRET || 'jx3c4b5d6e7f8g9h0i1j2k3l4m5n6o7p8q9r0s1t2u3v4w5x6y7z8a9b0c',
  jwtExpiration: '24h',
  mysqlConfig: {
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'ant_password',
    database: process.env.MYSQL_DATABASE || 'travel_app',
    port: process.env.MYSQL_PORT || 3306
  },
  recommendationServiceUrl: process.env.RECOMMENDATION_URL || 'http://localhost:8000'
};

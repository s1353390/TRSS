# Travel Recommendation System (TRSS)

A comprehensive travel recommendation system that provides personalized attraction and equipment recommendations for travelers. The system uses a hybrid approach combining traditional filtering methods with machine learning for balanced speed and effectiveness.

## 🏗️ Architecture

This is a monorepo containing three main components:

- **Backend** - REST API server built with Node.js and Express
- **Frontend** - Vue.js web application with Vuetify UI components
- **RS (Recommendation Service)** - Python-based machine learning microservice using FastAPI

## 🚀 Quick Start

### Prerequisites

- Node.js (v14+)
- Python (v3.8+)
- MySQL database
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <this-repository-url>
cd TRSS
```

2. Set up the backend:
```bash
cd backend
npm install
# Configure your database connection in src/config/index.js
npm run dev
```

3. Set up the frontend:
```bash
cd ../frontend
npm install
npm run serve
```

4. Set up the recommendation service:
```bash
cd ../RS
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python src/main.py
```

## 📁 Project Structure

```
TRSS/
├── backend/                 # Node.js REST API server
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── models/         # Data models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── middlewares/    # Authentication & error handling
│   ├── database_script.sql # Database schema
│   └── package.json
├── frontend/               # Vue.js web application
│   ├── src/
│   │   ├── components/     # Reusable Vue components
│   │   ├── views/         # Page components
│   │   ├── router/        # Route configuration
│   │   ├── store/         # Vuex state management
│   │   └── services/      # API communication
│   └── package.json
└── RS/                    # Python recommendation service
    ├── src/
    │   └── main.py        # FastAPI recommendation server
    └── requirements.txt
```

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express framework
- **MySQL** database with MySQL2 driver
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** enabled for cross-origin requests

### Frontend
- **Vue 3** with Composition API
- **Vuetify 3** for Material Design components
- **Vue Router** for navigation
- **Vuex** for state management
- **Axios** for HTTP requests

### Recommendation Service
- **FastAPI** for high-performance API
- **PyTorch** for deep learning models
- **scikit-learn** for traditional ML algorithms
- **pandas & numpy** for data processing
- **MySQL connector** for database integration

## 🔧 Features

### Core Features
- **User Authentication** - Secure registration and login system
- **Attraction Recommendations** - Personalized travel destination suggestions
- **Equipment Recommendations** - Travel gear suggestions based on preferences
- **Trip Planning** - Create and manage travel itineraries
- **User Profiles** - Customize preferences and view history
- **Feedback System** - Rate and review attractions and equipment

### Recommendation Engine
- **Hybrid Approach** - Combines collaborative filtering and content-based recommendations
- **Machine Learning** - Neural networks for pattern recognition
- **Real-time Processing** - Fast response times for user interactions
- **Personalization** - Adapts to user behavior and preferences

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Attractions
- `GET /api/attractions` - Get attractions with filtering
- `GET /api/attractions/:id` - Get attraction details

### Equipment
- `GET /api/equipment` - Get equipment recommendations
- `GET /api/equipment/:id` - Get equipment details

### Trips
- `GET /api/trips` - Get user trips
- `POST /api/trips` - Create new trip
- `PUT /api/trips/:id` - Update trip

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

## 🧪 Development

### Database Setup
1. Create a MySQL database
2. Run the database script:
```bash
mysql -u username -p database_name < backend/database_script.sql
```

### Environment Variables
Create `.env` files in each service directory with the required configuration:

**Backend (.env)**
```
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=trss_db
JWT_SECRET=your_jwt_secret
PORT=3000
```

**Recommendation Service (.env)**
```
MYSQL_HOST=localhost
MYSQL_USER=your_username
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=trss_db
API_PORT=8000
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built as part of academic research in travel recommendation systems
- Implements hybrid recommendation algorithms for improved accuracy
- Uses modern web technologies for scalable architecture

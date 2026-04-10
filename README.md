# PharmaFlow - Medicine Inventory Tracker

A modern, full-stack medicine inventory management system designed for small clinics and dispensaries.

## Features

- **User Authentication**: Secure registration and login system
- **Real-time Inventory Tracking**: Monitor stock levels, expiry dates, and thresholds
- **Color-coded Alerts**: Visual indicators for in-stock, low, critical, and expired medicines
- **Expiry Countdown**: Exact days remaining until expiry
- **Auto-generated Reorder Lists**: Procurement lists for critical and expired items
- **Search & Filter**: Find medicines by name, category, or status
- **Data Export**: CSV export for inventory and reorder lists
- **Offline Support**: Works without internet connection (PWA)
- **Responsive Design**: Optimized for desktop and mobile devices

## Database Implementation

### Backend Architecture ✅
- **Node.js + Express.js API server** - RESTful API with middleware
- **MongoDB database with Mongoose ODM** - Schema-based data modeling
- **JWT Authentication with secure token-based sessions** - Stateless auth
- **Password Hashing using bcrypt** - Secure password storage
- **Input Validation with express-validator** - Server-side validation
- **CORS Support for cross-origin requests** - Frontend integration

### Database Schema ✅

#### Users Collection
```javascript
{
  name: String (required),
  email: String (required, unique),
  clinic: String (required),
  password: String (required, hashed),
  role: String (enum: admin/user, default: user),
  createdAt: Date (auto-generated)
}
```

#### Medicines Collection
```javascript
{
  user: ObjectId (ref: User, required),
  name: String (required),
  category: String (required, enum),
  unit: String (required, enum),
  quantity: Number (required, min: 0),
  threshold: Number (required, min: 1),
  expiry: Date (required),
  batch: String,
  supplier: String,
  reorder: Number (min: 1),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### Indexes ✅
- **User + Name**: For medicine search queries
- **User + Expiry**: For expiry-based filtering
- **Email**: For user authentication

### Default Data ✅
The `seed.js` script populates the database with:
- **3 Sample Users**: Different clinics with login credentials
- **15 Sample Medicines**: Various categories, realistic data
- **Mixed Status**: In-stock, low, critical, and expired items

### Sample Login Credentials
After running `npm run seed`:
- **Dr. Sarah Johnson** | sarah.johnson@cityclinic.com | password123
- **Dr. Michael Chen** | michael.chen@healthcareplus.com | password123  
- **Dr. Emily Rodriguez** | emily.rodriguez@medcenter.com | password123

### API Endpoints ✅
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User authentication
- `GET /api/auth/me` - Current user profile
- `GET /api/medicines` - User's medicine inventory
- `POST /api/medicines` - Add new medicine
- `PUT /api/medicines/:id` - Update medicine
- `DELETE /api/medicines/:id` - Remove medicine
- `GET /api/medicines/stats` - Dashboard statistics

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or cloud instance like MongoDB Atlas)
- npm or yarn

### MongoDB Setup

#### Option 1: Local MongoDB Installation (Windows)
1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Install MongoDB following the installation wizard
3. Add MongoDB bin folder to your PATH environment variable
4. Create data directory: `mkdir C:\data\db`
5. Start MongoDB: `mongod` (in a separate terminal)
6. MongoDB will run on `mongodb://localhost:27017`

#### Option 1b: Docker (Recommended for local development)
If you have Docker Desktop installed, you can start MongoDB with:

```bash
docker compose up -d
```

#### Option 2: MongoDB Atlas (Cloud - Recommended for Production)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Get your connection string from Atlas dashboard
4. Update `.env` file with your Atlas connection string

### Backend Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```
   # For local MongoDB
   MONGODB_URI=mongodb://localhost:27017/pharmaflow

   # For MongoDB Atlas (replace with your connection string)
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pharmaflow?retryWrites=true&w=majority

   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-very-long-random-string
   PORT=5000

   # Real-world default: MongoDB is required.
   # Set this to true only to demo without MongoDB.
   DEMO_IN_MEMORY=false
   ```

3. **Seed the Database** (Optional - adds sample data)
   ```bash
   npm run seed
   ```

4. **Start the Backend Server**
   ```bash
   npm start
   # or for development
   npm run dev
   ```

   The API will be available at `http://localhost:5000`

### Frontend Setup

1. **Serve the Frontend**
   Since it's a static site, you can serve it using any web server or even open `index.html` directly in a browser.

   For development with live reload, you can use:
   ```bash
   npx http-server
   ```

2. **Access the Application**
   - Registration: `http://localhost:8080/register.html`
   - Login: `http://localhost:8080/login.html`
   - Dashboard: `http://localhost:8080/index.html`

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

### Medicines
- `GET /api/medicines` - Get all medicines for user
- `POST /api/medicines` - Create new medicine
- `PUT /api/medicines/:id` - Update medicine
- `DELETE /api/medicines/:id` - Delete medicine
- `GET /api/medicines/stats` - Get inventory statistics

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  clinic: String,
  password: String (hashed),
  role: String (default: 'user'),
  createdAt: Date
}
```

### Medicine
```javascript
{
  user: ObjectId (ref: User),
  name: String,
  category: String,
  unit: String,
  quantity: Number,
  threshold: Number,
  expiry: Date,
  batch: String,
  supplier: String,
  reorder: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## Usage

1. **Register** a new account or **Login** with existing credentials
2. **Add Medicines** using the form with all relevant details
3. **Monitor** the dashboard for alerts and statistics
4. **Search & Filter** medicines as needed
5. **Export** data for external use
6. **Generate** reorder lists for procurement

## Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure authentication with expiration
- **Input Validation**: Server-side validation with express-validator
- **CORS Protection**: Configured for secure cross-origin requests
- **User Isolation**: Each user can only access their own data

## Deployment

### Production Considerations
- Change JWT secret to a strong, random key
- Use environment variables for all sensitive data
- Set up HTTPS in production
- Configure MongoDB connection string for production database
- Implement rate limiting for API endpoints
- Add logging and monitoring

### Example Production Setup
```bash
# Environment variables
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/pharmaflow
JWT_SECRET=your-production-jwt-secret
PORT=5000
NODE_ENV=production
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - Free for personal and commercial use.
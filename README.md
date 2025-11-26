# UniTrade - University-based Marketing Platform

UniTrade is a web application designed for university students to buy and sell products within their campus community. It provides a convenient platform for students to list their products, communicate with potential buyers, and manage their sales.

## Features

### For Sellers
- Create an account with email, phone number, student ID, location, department, level, and course
- Upload products with images, descriptions, stock numbers, and prices
- Manage product listings
- Communicate with potential buyers through built-in messaging system
- Receive and respond to product reviews
- Personalized profile page
- Settings management

### For Buyers
- Create an account with personal information
- Browse available products
- Add products to cart or wishlist
- Place and track orders
- Communicate with sellers through built-in messaging system
- Write reviews and rate products
- Personalized profile page
- Settings management

### For Administrators
- Monitor all platform activities through comprehensive dashboards
- Manage users (delete or block accounts)
- Manage products (view, toggle status, toggle featured, clear reports, delete)
- Manage orders (view, update status, track payment status)
- View analytics and reports including product statistics and order metrics
- Ensure platform integrity by handling reported products and reviews

## Technology Stack
- Frontend: React.js with Bootstrap for UI
- Backend: Firebase (Authentication, Firestore, Storage)
- Routing: React Router
- State Management: React Context API

## Getting Started

1. Clone the repository
2. Install dependencies with `npm install`
3. Start the development server with `npm start`
4. Access the application at `http://localhost:3000`

## Project Structure
```
unitrade/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   └── ...
│   ├── contexts/
│   ├── hooks/
│   ├── pages/
│   ├── styles/
│   └── utils/
└── package.json
```

## License
This project is created for educational purposes for the University of Energy and Natural Resources.

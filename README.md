🎉 Event Management System (MERN Stack)

A full-featured Event Management System built using the MERN stack with role-based authentication, vendor management, membership lifecycle handling, cart functionality, and secure admin controls.

This system supports three roles:

👑 Admin

🛍️ Vendor

👤 User


![Main Dashboard](./public/image.png)


🚀 Features


🔐 Authentication & Security

Role-based login (Admin / Vendor / User)

Session-based authentication

Password hashing using bcrypt

Account activation / deactivation

Protected routes using middleware

Custom 404 error page




👑 Admin Panel

Dashboard

User Management

Add User

Update User

Activate / Deactivate User

Vendor Management

Add Vendor

Update Vendor

Activate / Deactivate Vendor

Auto-cancel vendor pending orders on deactivation

Membership Management

Add membership

Update membership via membership number search

Extend membership (6 months)

Cancel membership

Auto-expire memberships

Reports Module

Users Report

Vendors Report

Membership Report

Orders Report

![admin-dashboard](./public/image2.png)



🛍️ Vendor Module

Secure vendor login

Add products

Manage only their own orders

Update order status:

Received

Preparing

Out for Delivery

Delivered

Blocked automatically if account is deactivated

![alt text](./public/image3.png)
![manage-order](./public/image4.png)



👤 User Module

View only active vendors

View products by selected vendor

Add products to cart (with quantity control)

Update cart quantity

Remove cart items

Checkout system

Order tracking

Orders visible only to respective user


![alt text](./public/image5.png)
![alt text](./public/image6.png)
![alt text](./public/image7.png)

🛠️ Tech Stack
Backend

Node.js

Express.js

MongoDB

Mongoose

bcrypt

express-session

Frontend

EJS

HTML

CSS




📁 Project Structure

event-management-system/
│
├── models/
│ ├── User.js
│ ├── Vendor.js
│ ├── Product.js
│ ├── Cart.js
│ ├── Order.js
│ └── Membership.js
│
├── routes/
│ ├── authRoutes.js
│ ├── adminRoutes.js
│ ├── vendorRoutes.js
│ └── userRoutes.js
│
├── middleware/
│ ├── authMiddleware.js
│ └── roleMiddleware.js
│
├── views/
│
├── server.js
└── README.md




⚙️ Installation & Setup
1️⃣ Clone the Repository

git clone https://github.com/your-username/event-management-system.git

cd event-management-system

2️⃣ Install Dependencies

npm install

3️⃣ Create .env File

Create a .env file in the root directory and add:

MONGO_URI=your_mongodb_connection_string
SESSION_SECRET=your_secret_key
PORT=3000

4️⃣ Start the Server

node server.js

Server will run at:

http://localhost:3000





🔒 Security Features

Passwords stored using bcrypt hashing

Role-based middleware protection

Session validation on every request

Vendor order isolation (vendors manage only their own orders)

Auto-cancel pending orders when vendor is deactivated

Hidden inactive vendors from user side





🧠 System Design Highlights

Clean MVC architecture

Separated route modules

Middleware-based access control

Membership lifecycle management

Secure cart operations

Backend validation for quantities

Session-based selected vendor persistence




📈 Future Improvements

JWT-based authentication

Payment gateway integration

Email notifications

Admin analytics dashboard

Real-time order updates (Socket.io)

File upload using Multer

Pagination for reports

Production-ready error handling




🎯 Learning Outcomes

This project demonstrates:

Full-stack MERN development

Authentication & authorization

Secure password handling

Role-based architecture

Order & cart logic implementation

Data consistency handling

Membership lifecycle implementation




👨‍💻 Author

Pratyush Kumar Dubey
B.Tech Computer Science
Full Stack Developer (MERN)
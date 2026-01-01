# Skill Learning Management System

A full-stack Learning Management System (LMS) built with Spring Boot backend and React frontend.

## Features

- 🔐 User Authentication (Admin, Instructor, Student roles)
- 📚 Course Management (Create, Edit, Delete courses)
- 📝 Topic Management with multiple material types (PDF, Video, Links)
- 👥 Role-based access control
- 🎨 Responsive UI design

## Tech Stack

### Backend
- Java Spring Boot
- Spring Security with JWT
- Hibernate/JPA
- MySQL Database
- Maven

### Frontend
- React.js
- React Router
- Axios for API calls
- CSS for styling

## Project Structure

```
Skill/
├── auth-backend/          # Spring Boot backend
│   ├── src/
│   │   ├── main/java/com/skillforge/authbackend/
│   │   │   ├── controller/
│   │   │   ├── model/
│   │   │   ├── repository/
│   │   │   ├── service/
│   │   │   └── config/
│   │   └── resources/
│   └── pom.xml
├── auth-frontend/         # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
└── uploads/              # File storage
```

## Getting Started

### Prerequisites
- Java 17 or higher
- Node.js 14 or higher
- MySQL 8.0 or higher
- Maven 3.6+

### Backend Setup

1. Navigate to the backend directory:
```bash
cd auth-backend
```

2. Configure database in `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/skillforge
spring.datasource.username=your_username
spring.datasource.password=your_password
```

3. Build and run:
```bash
mvn clean install
mvn spring-boot:run
```

Backend will run on `http://localhost:8080`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd auth-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

Frontend will run on `http://localhost:3000`

## Default Users

After initial setup, you can register users with these roles:
- Admin: Full system access
- Instructor: Create and manage courses
- Student: View and enroll in courses

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login

### Courses
- `GET /courses` - Get all courses
- `POST /courses` - Create course (Instructor/Admin)
- `PUT /courses/{id}` - Update course (Instructor/Admin)
- `DELETE /courses/{id}` - Delete course (Instructor/Admin)

### Topics
- `POST /courses/{id}/topics` - Add topic to course
- `PUT /courses/topics/{id}` - Update topic
- `DELETE /courses/topics/{id}` - Delete topic
- `POST /courses/topics/{topicId}/materials` - Add material to topic

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Team Collaboration

### For Team Members:
1. Clone the repository
2. Create a new branch for your feature
3. Make your changes
4. Push and create a Pull Request

### Branch Naming Convention:
- `feature/feature-name` - New features
- `bugfix/bug-description` - Bug fixes
- `hotfix/critical-fix` - Critical fixes

## License

This project is licensed under the MIT License.

## Contact

For questions or support, please contact the development team.

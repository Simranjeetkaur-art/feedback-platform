# 360° Feedback Platform

A comprehensive web-based 360° feedback survey platform that enables organizations to conduct multi-source feedback collection, analysis, and reporting with enterprise-grade security and scalability.

## Features

### Core Functionality
- **Multi-source Feedback Collection**: Self, manager, peer, direct report, and external feedback
- **Survey Builder**: Drag-and-drop interface with multiple question types
- **Analytics Dashboard**: Individual and organizational insights with data visualization
- **Report Generation**: PDF and Excel reports with competency analysis
- **User Management**: Role-based access control with 4 user roles
- **Notification System**: Email and in-app notifications with customizable preferences

### Question Types
- Multiple Choice (single/multiple selection)
- Likert Scale (1-5, 1-10 rating scales)
- Open Text (short/long text responses)
- Ranking questions
- Yes/No questions
- Numerical questions

### User Roles
- **Administrator**: Full system access and management
- **HR Manager**: Survey creation, user management, analytics access
- **Employee**: Survey participation and personal analytics
- **Reviewer**: Survey response submission

### Security Features
- JWT authentication with refresh tokens
- Role-based access control (RBAC)
- Data encryption at rest and in transit
- Input validation and SQL injection protection
- XSS protection with Content Security Policy
- Rate limiting and CORS configuration

## Technology Stack

### Backend
- **Framework**: Django 4.2.7 with Django REST Framework
- **Database**: PostgreSQL 15
- **Authentication**: JWT with Simple JWT
- **Task Queue**: Celery with Redis
- **Email**: Django email backend with SMTP support
- **File Storage**: Local storage with cloud storage support

### Frontend
- **Framework**: React 18 with TypeScript
- **State Management**: Redux Toolkit
- **UI Library**: Material-UI (MUI) v5
- **Routing**: React Router v6
- **Form Handling**: React Hook Form with Yup validation
- **Charts**: Recharts and Chart.js
- **HTTP Client**: Axios with interceptors

### Infrastructure
- **Containerization**: Docker and Docker Compose
- **Database**: PostgreSQL with Redis for caching
- **Web Server**: Gunicorn (production)
- **Static Files**: WhiteNoise with cloud storage support
- **Monitoring**: Django logging with structured logs

## Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker and Docker Compose (optional)

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd 360feedback
   ```

2. **Backend Setup**
   ```bash
   # Create virtual environment
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate

   # Install dependencies
   pip install -r requirements.txt

   # Copy environment file
   cp .env.example .env
   # Edit .env with your configuration

   # Run database migrations
   python manage.py migrate

   # Create superuser
   python manage.py createsuperuser

   # Start development server
   python manage.py runserver
   ```

3. **Frontend Setup**
   ```bash
   # Install dependencies
   npm install

   # Start development server
   npm start
   ```

4. **Start Celery Worker** (in separate terminal)
   ```bash
   celery -A feedback360 worker -l info
   ```

### Docker Setup

1. **Start all services**
   ```bash
   docker-compose up -d
   ```

2. **Run migrations**
   ```bash
   docker-compose exec backend python manage.py migrate
   ```

3. **Create superuser**
   ```bash
   docker-compose exec backend python manage.py createsuperuser
   ```

## Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Django Settings
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database Settings
DB_NAME=feedback360
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432

# Redis Settings
REDIS_URL=redis://127.0.0.1:6379/1
CELERY_BROKER_URL=redis://localhost:6379/0
CELERY_RESULT_BACKEND=redis://localhost:6379/0

# Email Settings
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=noreply@feedback360.com

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### Database Schema

The platform includes the following core models:

- **Users**: User management with roles and organizational hierarchy
- **Surveys**: Survey creation and management
- **Questions**: Flexible question types with validation
- **Survey Assignments**: Reviewer-reviewee relationships
- **Responses**: Survey response data
- **Reports**: Generated analytics reports
- **Notifications**: User notification system

## API Documentation

The API documentation is available at:
- Swagger UI: `http://localhost:8000/swagger/`
- ReDoc: `http://localhost:8000/redoc/`

### Key API Endpoints

- **Authentication**: `/api/v1/auth/`
- **Users**: `/api/v1/users/`
- **Surveys**: `/api/v1/surveys/`
- **Analytics**: `/api/v1/analytics/`
- **Notifications**: `/api/v1/notifications/`

## Usage

### Creating a Survey

1. Navigate to "Create Survey" (Admin/HR Manager only)
2. Fill in survey details (title, description, dates)
3. Add questions using the question builder
4. Configure reviewer settings and anonymity
5. Assign reviewers to reviewees
6. Activate the survey

### Responding to Surveys

1. Check "My Surveys" for pending assignments
2. Click "Start Survey" to begin
3. Answer questions with auto-save functionality
4. Submit completed survey

### Viewing Analytics

1. Access "Analytics" dashboard
2. View individual or organizational insights
3. Generate reports in PDF/Excel format
4. Export data for further analysis

## Testing

### Backend Tests
```bash
# Run all tests
python manage.py test

# Run with coverage
coverage run --source='.' manage.py test
coverage report
coverage html
```

### Frontend Tests
```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## Deployment

### Production Deployment

1. **Set production environment variables**
   ```env
   DEBUG=False
   SECRET_KEY=your-production-secret-key
   ALLOWED_HOSTS=your-domain.com
   ```

2. **Use production database and Redis**
   ```env
   DB_HOST=your-production-db-host
   REDIS_URL=your-production-redis-url
   ```

3. **Configure email settings**
   ```env
   EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
   EMAIL_HOST=your-smtp-host
   ```

4. **Deploy with Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Cloud Deployment

The platform is designed to be deployed on:
- AWS (EC2, RDS, ElastiCache, S3)
- Azure (App Service, SQL Database, Redis Cache, Blob Storage)
- Google Cloud Platform (Compute Engine, Cloud SQL, Memorystore, Cloud Storage)

## Security Considerations

- All passwords are hashed using Django's built-in password hashing
- JWT tokens have configurable expiration times
- API endpoints are protected with authentication and authorization
- Input validation prevents SQL injection and XSS attacks
- CORS is configured for secure cross-origin requests
- Rate limiting prevents abuse

## Performance Optimization

- Database queries are optimized with select_related and prefetch_related
- Redis caching for frequently accessed data
- Pagination for large datasets
- Lazy loading for frontend components
- CDN support for static files

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API documentation

## Roadmap

- [ ] Advanced analytics with machine learning insights
- [ ] Mobile app for iOS and Android
- [ ] Integration with HR systems (Workday, BambooHR)
- [ ] Advanced reporting with custom dashboards
- [ ] Multi-language support
- [ ] Advanced workflow automation
- [ ] Real-time collaboration features

# Render Deployment Configuration

## Build Command
```
npm install
```

## Start Command  
```
npm start
```

## Environment Variables (Set in Render Dashboard)
```
DB_HOST=your_postgres_host
DB_PORT=5432
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
DB_SSL=true
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
PORT=3000
JWT_SECRET=your_jwt_secret_key
NODE_ENV=production
```

## Auto-Deploy
- Connect GitHub repository to Render
- Enable auto-deploy on push to main branch
- Set root directory to project folder

## Health Check
The application will be available at: https://your-app-name.onrender.com

## Database
- Use existing PostgreSQL database on Render
- Connection details already configured in .env
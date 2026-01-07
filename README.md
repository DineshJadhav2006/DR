# 🎓 Smart College Attendance System

A comprehensive web-based attendance management system with advanced features like voice recognition, emotion detection, GPS verification, and AI-powered analytics.

## ✨ Features

### 📊 Core Attendance Management
- **Manual Attendance Marking** - Traditional form-based entry
- **Voice Recognition** - Mark attendance using voice commands
- **Camera Integration** - Emotion-based attendance with mood detection
- **GPS Verification** - Location-based campus verification
- **Drag & Drop Interface** - Interactive student management

### 🤖 Smart Features
- **AI Analytics** - Intelligent insights and recommendations
- **Real-time Charts** - Live attendance trends and statistics
- **Weather Impact** - Attendance prediction based on weather
- **Gamification** - Points, streaks, and achievement system
- **Social Network Analysis** - Student interaction patterns

### 👥 Multi-Role System
- **Teacher Dashboard** - Mark attendance, view analytics
- **HOD Panel** - Approve records, manage departments
- **Principal Dashboard** - Comprehensive reports and insights

### 📧 Communication
- **Email Notifications** - Automatic parent notifications
- **Leave Management** - Apply, approve, and track leave requests
- **Real-time Updates** - Live statistics and notifications

### 📈 Analytics & Reports
- **Interactive Charts** - Weekly, monthly, yearly trends
- **Subject-wise Analysis** - Performance by subjects
- **Student Performance** - Individual attendance tracking
- **Data Export** - CSV export functionality

## 🚀 Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Charts**: Chart.js
- **Styling**: Custom CSS with animations
- **Icons**: Font Awesome

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/attendance-system.git
   cd attendance-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   DB_HOST=your_database_host
   DB_PORT=5432
   DB_USER=your_database_user
   DB_PASSWORD=your_database_password
   DB_NAME=your_database_name
   DB_SSL=true
   
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   
   PORT=3000
   JWT_SECRET=your_jwt_secret
   ```

4. **Start the application**
   ```bash
   npm start
   ```

5. **Access the application**
   Open your browser and navigate to `http://localhost:3000`

## 🌐 Deployment

### Render Deployment
1. Connect your GitHub repository to Render
2. Set environment variables in Render dashboard
3. Deploy automatically on push to main branch

### Environment Variables for Production
- `DB_HOST` - PostgreSQL database host
- `DB_USER` - Database username
- `DB_PASSWORD` - Database password
- `DB_NAME` - Database name
- `EMAIL_USER` - Gmail address for notifications
- `EMAIL_PASS` - Gmail app password

## 📱 Usage

### For Teachers
1. Navigate to Teacher section
2. Use any attendance marking method:
   - Manual form entry
   - Voice commands ("Mark John Doe as Present")
   - Drag & drop students
   - Camera-based emotion detection
3. View real-time analytics and reports

### For HOD/Principal
1. Access respective dashboards
2. Review attendance reports
3. Approve leave applications
4. Generate comprehensive analytics

### For Students/Parents
- Receive email notifications for absences
- Apply for leave through the system
- Track attendance history

## 🔧 API Endpoints

- `GET /api/students` - Get all students
- `POST /api/attendance` - Mark attendance
- `GET /api/attendance` - Get attendance records
- `GET /api/stats` - Get attendance statistics
- `POST /api/leaves` - Submit leave application
- `GET /api/analytics/weekly` - Get weekly analytics

## 🎨 Screenshots

[Add screenshots of your application here]

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Dinesh Jadhav**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

## 🙏 Acknowledgments

- Chart.js for beautiful charts
- Font Awesome for icons
- PostgreSQL for robust database
- Render for hosting platform

---

⭐ **Star this repository if you found it helpful!**
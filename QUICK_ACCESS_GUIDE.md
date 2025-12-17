# 🚀 Housemate - Quick Access Guide

## 🌐 All Your Applications

### 1. 👥 **User Web App** (Main Product)
**URL**: http://localhost:3003

**What it is**: The main user-facing application where people find roommates and apartments

**Pages Available**:
- `/login` - Login page
- `/register` - Registration page
- `/` - Home dashboard (after login)
- `/profile` - User profile management
- `/roommates` - Find compatible roommates
- `/listings` - Browse apartments
- `/create-listing` - Post your listing
- `/messages` - Chat with matches

**Test Account**: Register at http://localhost:3003/register

---

### 2. 🔧 **Admin Dashboard**
**URL**: http://localhost:3001

**What it is**: Administrative interface for moderators and platform management

**Pages Available**:
- `/dashboard` - Platform statistics
- `/users` - User management
- `/all-listings` - All listings management
- `/flagged-listings` - Review flagged content
- `/verifications` - ID verification approval
- `/reports` - User reports management

**Login Credentials**:
- Email: `admin@housemate.com`
- Password: `admin123`

---

### 3. 📡 **Backend API**
**URL**: http://localhost:3000

**What it is**: RESTful API serving both applications

**Health Check**: http://localhost:3000/health

**API Base**: http://localhost:3000/api/v1

---

## 🎯 Quick Start for Testing

### Test the User Experience:

1. **Open**: http://localhost:3003
2. **Register**: Create a new account
3. **Profile**: Fill in your details
4. **Explore**: Try all the features!

### Test Admin Features:

1. **Open**: http://localhost:3001
2. **Login**: admin@housemate.com / admin123
3. **Manage**: View users, listings, reports

---

## 📊 Current Status

| Service | Status | Port | Purpose |
|---------|--------|------|---------|
| User Web App | ✅ Running | 3003 | Main product |
| Admin Dashboard | ✅ Running | 3001 | Moderation |
| Backend API | ✅ Running | 3000 | Data & logic |
| PostgreSQL | ✅ Connected | 5432 | Database |

---

## 🎨 What You'll See

### User Web App Features:
- ✅ Beautiful login/register pages
- ✅ Home dashboard with statistics
- ✅ Profile creation and editing
- ✅ Roommate search with compatibility scores
- ✅ Apartment listing search
- ✅ Create new listings
- ✅ Messaging interface
- ✅ Responsive design
- ✅ Modern UI with gradients

### Admin Dashboard Features:
- ✅ Platform statistics
- ✅ User management (search, suspend, activate)
- ✅ Listing management (feature, delete)
- ✅ Flagged content review
- ✅ ID verification approval
- ✅ User reports handling

---

## 📚 Documentation

- **WEBAPP_USER_GUIDE.md** - Complete user app guide
- **WEBAPP_VISUAL_GUIDE.md** - Visual page previews
- **ADMIN_FEATURES_COMPLETED.md** - Admin features documentation
- **WEB_APP_READY.md** - Technical details
- **API_DOCUMENTATION.md** - API endpoints reference

---

## 🔥 Start Here!

### For Users:
👉 **http://localhost:3003**
- Register → Create Profile → Find Roommates!

### For Admins:
👉 **http://localhost:3001**
- Login → Manage Users → Review Content!

---

## ✨ Everything is Ready!

All three applications are running and fully functional. The backend is connected to PostgreSQL, all features work, and the UI is polished and ready to use.

**Just open your browser and start exploring!** 🎉

---

**Quick Links**:
- User App: http://localhost:3003
- Admin: http://localhost:3001
- API Health: http://localhost:3000/health

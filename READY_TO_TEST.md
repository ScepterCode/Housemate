# 🎉 Housemate Platform - Ready to Test!

## ✅ Everything is Running

All three applications are live and ready:

| Application | URL | Status |
|-------------|-----|--------|
| **User Web App** | http://localhost:3003 | ✅ Running |
| **Admin Dashboard** | http://localhost:3001 | ✅ Running |
| **Backend API** | http://localhost:3000 | ✅ Running |

---

## 🔑 Test Credentials

All credentials are saved in **`TEST_CREDENTIALS.txt`**

### Quick Reference:

#### 👨‍🎓 Student User
```
URL:      http://localhost:3003
Email:    student@example.com
Password: Student123!
Name:     Emma Johnson
```

#### 💼 Professional User
```
URL:      http://localhost:3003
Email:    professional@example.com
Password: Professional123!
Name:     Michael Chen
```

#### 🔧 Admin User
```
URL:      http://localhost:3001
Email:    admin@housemate.com
Password: admin123
```

---

## 🚀 Start Testing Now!

### Option 1: Test as Student

1. Open: http://localhost:3003
2. Login with: `student@example.com` / `Student123!`
3. You'll see Emma Johnson's profile
4. Explore:
   - Home dashboard
   - Find roommates (search for Michael)
   - Browse listings
   - Create a listing
   - Messages

### Option 2: Test as Professional

1. Open: http://localhost:3003 (in incognito/private window)
2. Login with: `professional@example.com` / `Professional123!`
3. You'll see Michael Chen's profile
4. Explore the same features from a professional's perspective

### Option 3: Test Admin Features

1. Open: http://localhost:3001
2. Login with: `admin@housemate.com` / `admin123`
3. Explore:
   - Dashboard statistics
   - Users management (see Emma and Michael)
   - All listings
   - Flagged content
   - ID verifications
   - Reports

---

## 🎯 Suggested Test Flow

### 1. User Experience Test (15 minutes)

**As Student (Emma):**
1. Login at http://localhost:3003
2. View home dashboard
3. Go to "Find Roommates"
4. Search for roommates (you should see Michael)
5. Note the compatibility score
6. Click "Send Message" (if available)
7. Go to "Browse Listings"
8. Search for apartments
9. Go to "Post Listing"
10. Create a test listing

**As Professional (Michael):**
1. Open incognito window
2. Login at http://localhost:3003
3. Go to "Find Roommates"
4. Search for Emma
5. View compatibility
6. Check messages
7. Browse listings

### 2. Admin Test (10 minutes)

**As Admin:**
1. Login at http://localhost:3001
2. View Dashboard statistics
3. Go to "Users" page
4. Search for "emma" or "michael"
5. Click "View" on a user
6. See their profile details
7. Go to "All Listings"
8. View any listings created
9. Test "Feature" button
10. Check other moderation pages

---

## 🐛 Known Issues & Solutions

### Issue: 429 Too Many Requests
**Solution**: Rate limiting has been adjusted for development
- Development: 50 login attempts per 15 minutes
- If you still hit the limit, wait 15 minutes or restart the backend

### Issue: Cannot login
**Solution**: 
- Make sure you're using the correct credentials from TEST_CREDENTIALS.txt
- Check that backend is running (http://localhost:3000/health)
- Clear browser localStorage and try again

### Issue: Profile not loading
**Solution**:
- The test accounts already have profiles created
- If you create a new account, you'll need to create a profile first

---

## 📊 What to Look For

### User Web App:
- ✅ Beautiful gradient login/register pages
- ✅ Responsive navigation bar
- ✅ Home dashboard with statistics
- ✅ Profile view and edit modes
- ✅ Search filters working
- ✅ Compatibility scores displayed
- ✅ Message interface
- ✅ Form validation
- ✅ Error messages

### Admin Dashboard:
- ✅ Clean sidebar navigation
- ✅ User management table
- ✅ Search and filter functionality
- ✅ Modal dialogs for details
- ✅ Action buttons (suspend, activate, delete)
- ✅ Listing management
- ✅ Feature/unfeature listings
- ✅ All existing moderation features

---

## 🎨 UI Features to Notice

### Design Elements:
- Purple gradient theme (#667eea → #764ba2)
- Card-based layouts with shadows
- Smooth hover effects
- Rounded corners
- Professional typography
- Consistent spacing

### Interactive Elements:
- Buttons change color on hover
- Cards lift up on hover
- Smooth transitions
- Loading states
- Form validation feedback

---

## 📱 Test on Different Devices

The webapp is responsive! Try:
- Desktop browser (full width)
- Resize window to tablet size
- Resize to mobile size
- Everything should adapt beautifully

---

## 🔥 Quick Commands

### Restart All Services:
```powershell
.\start-all.ps1
```

### Check Service Status:
```powershell
# Backend health
curl http://localhost:3000/health

# User app
curl http://localhost:3003

# Admin dashboard
curl http://localhost:3001
```

### View Logs:
Check the terminal windows where services are running

---

## ✨ You're All Set!

Everything is configured, running, and ready to test. Just open your browser and start exploring!

**Start Here**: http://localhost:3003

Login with either:
- `student@example.com` / `Student123!`
- `professional@example.com` / `Professional123!`

Enjoy testing your Housemate platform! 🏠🎉

---

**Last Updated**: November 30, 2025
**Status**: ✅ All Systems Operational

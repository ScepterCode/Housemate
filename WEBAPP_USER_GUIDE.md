# 🏠 Housemate User Web App - Complete Guide

## 🌐 Access the App

**URL**: http://localhost:3003

The user-facing web application is fully functional and ready to use!

---

## 📱 Available Pages & Features

### 1. 🔐 **Login Page** (`/login`)

**URL**: http://localhost:3003/login

**Features:**
- Email and password login
- Form validation
- Error messages for invalid credentials
- "Register here" link to sign up
- Beautiful gradient background
- Responsive design

**Test It:**
1. Visit http://localhost:3003/login
2. Try logging in (you'll need to register first)

---

### 2. ✍️ **Registration Page** (`/register`)

**URL**: http://localhost:3003/register

**Features:**
- Full name input
- Email validation
- Role selection (Student or Professional)
- Password with confirmation
- Password strength validation (min 8 characters)
- "Login here" link for existing users
- Automatic login after registration

**Test It:**
1. Visit http://localhost:3003/register
2. Fill in the form:
   - Name: Your Name
   - Email: test@example.com
   - Role: Student or Professional
   - Password: password123
   - Confirm Password: password123
3. Click "Register"
4. You'll be automatically logged in and redirected to profile creation

---

### 3. 🏡 **Home Dashboard** (`/`)

**URL**: http://localhost:3003/ (after login)

**Features:**
- Welcome message with your name
- Platform statistics cards:
  - Suggested Matches count
  - Available Listings count
  - Unread Messages count
- Quick action cards:
  - 👥 Find Roommates
  - 🏘️ Browse Listings
  - ➕ Post Listing
  - 💬 Messages
- Suggested roommates section (top 3 matches)
- Compatibility scores displayed
- Clean, modern UI

**What You'll See:**
- Personalized greeting
- Easy navigation to all features
- Your top roommate matches
- Quick access buttons

---

### 4. 👤 **Profile Page** (`/profile`)

**URL**: http://localhost:3003/profile

**Features:**
- Create your profile (first time)
- Edit existing profile
- Profile fields:
  - Age
  - Gender (Male, Female, Non-binary, Other)
  - Budget range (Min and Max)
  - Bio/About yourself
- Save and cancel buttons
- View mode and edit mode

**Test It:**
1. After registration, you'll be prompted to create your profile
2. Fill in:
   - Age: 25
   - Gender: Select one
   - Min Budget: $800
   - Max Budget: $1500
   - Bio: "Looking for a clean, quiet roommate..."
3. Click "Save Profile"

---

### 5. 👥 **Find Roommates** (`/roommates`)

**URL**: http://localhost:3003/roommates

**Features:**
- Search for compatible roommates
- Filter by:
  - Budget range (min/max)
  - Location
- View compatibility scores (0-100%)
- See roommate details:
  - Name
  - Budget range
  - Bio preview
- "Send Message" button for each match
- Real-time search results

**Test It:**
1. Visit http://localhost:3003/roommates
2. Enter filters:
   - Min Budget: 500
   - Max Budget: 2000
   - Location: Boston
3. Click "Search"
4. View matching roommates with compatibility scores

---

### 6. 🏘️ **Browse Listings** (`/listings`)

**URL**: http://localhost:3003/listings

**Features:**
- Search for apartments and rooms
- Filter by:
  - Rent range (min/max)
  - Location (city/area)
- View listing details:
  - Monthly rent
  - Location/address
  - Property type
  - Description preview
- "Contact Owner" button
- Sorted by relevance

**Test It:**
1. Visit http://localhost:3003/listings
2. Enter filters:
   - Min Rent: 800
   - Max Rent: 1500
   - Location: Boston
3. Click "Search"
4. Browse available listings

---

### 7. ➕ **Create Listing** (`/create-listing`)

**URL**: http://localhost:3003/create-listing

**Features:**
- Post your apartment or room
- Required fields:
  - Address
  - City
  - State
  - Zip Code
  - Monthly Rent
  - Property Type (Apartment, House, Condo, Studio)
  - Number of Bedrooms
  - Description
- Form validation
- Success message after posting

**Test It:**
1. Visit http://localhost:3003/create-listing
2. Fill in the form:
   - Address: 123 Main St
   - City: Boston
   - State: MA
   - Zip: 02101
   - Rent: 1200
   - Type: Apartment
   - Bedrooms: 2
   - Description: "Spacious 2BR apartment..."
3. Click "Create Listing"

---

### 8. 💬 **Messages** (`/messages`)

**URL**: http://localhost:3003/messages

**Features:**
- Two-panel layout:
  - Left: Conversations list
  - Right: Message thread
- View all your conversations
- Real-time messaging
- Message history
- Send new messages
- Timestamps for each message
- "Type a message..." input
- Send button

**Test It:**
1. Visit http://localhost:3003/messages
2. Click on a conversation (if you have any)
3. Type a message and press Enter or click Send
4. See your messages appear in real-time

---

## 🎨 Design Features

### Visual Design:
- **Modern gradient backgrounds** on auth pages
- **Card-based layouts** for content
- **Smooth transitions** and hover effects
- **Responsive design** - works on all screen sizes
- **Professional color scheme**:
  - Primary: Purple gradient (#667eea to #764ba2)
  - Success: Green
  - Danger: Red
  - Neutral: Grays

### User Experience:
- **Loading states** for async operations
- **Error messages** for failed actions
- **Form validation** with helpful feedback
- **Empty states** when no data available
- **Intuitive navigation** with clear labels
- **Accessibility** features built-in

---

## 🚀 Quick Start Guide

### For New Users:

1. **Register** (http://localhost:3003/register)
   - Create your account
   - Choose your role (Student/Professional)

2. **Create Profile** (http://localhost:3003/profile)
   - Add your details
   - Set your budget preferences
   - Write a bio

3. **Find Roommates** (http://localhost:3003/roommates)
   - Search for compatible matches
   - View compatibility scores
   - Send messages to potential roommates

4. **Browse Listings** (http://localhost:3003/listings)
   - Search for apartments
   - Filter by price and location
   - Contact listing owners

5. **Post Your Listing** (http://localhost:3003/create-listing)
   - Share your available room/apartment
   - Reach potential roommates

6. **Chat** (http://localhost:3003/messages)
   - Message your matches
   - Coordinate viewings
   - Get to know potential roommates

---

## 🔑 Test Accounts

### Create Your Own:
Since this is a fresh installation, you'll need to register:

1. Go to http://localhost:3003/register
2. Use any email (e.g., `john@example.com`)
3. Create a password
4. Start using the app!

### Multiple Test Users:
To test matching and messaging:
1. Register multiple accounts (use different emails)
2. Create profiles for each
3. Search for roommates
4. Send messages between accounts

---

## 📊 What's Working

### ✅ Fully Functional:
- User registration and login
- Profile creation and editing
- Roommate search with filters
- Listing search with filters
- Create new listings
- Messaging interface
- Navigation between pages
- Responsive design
- Form validation
- Error handling

### 🔄 Connected to Backend:
- All API calls work
- Data persists in PostgreSQL
- Authentication with JWT tokens
- Real-time updates ready (Socket.io)

---

## 🎯 User Flow Example

### Complete User Journey:

1. **Visit** http://localhost:3003
   - Redirected to login

2. **Register** a new account
   - Fill in details
   - Automatic login

3. **Create Profile**
   - Add personal information
   - Set preferences

4. **Home Dashboard**
   - See suggested matches
   - View statistics
   - Quick actions

5. **Find Roommates**
   - Search with filters
   - View compatibility
   - Send messages

6. **Browse Listings**
   - Search apartments
   - Contact owners

7. **Post Listing** (optional)
   - Share your space

8. **Messages**
   - Chat with matches
   - Coordinate meetings

---

## 🌟 Key Features Highlights

### Roommate Matching:
- **Compatibility Algorithm**: Calculates match percentage based on:
  - Budget overlap
  - Lifestyle preferences
  - Location proximity
- **Smart Suggestions**: Top matches on home page
- **Detailed Profiles**: See full information before messaging

### Listing Management:
- **Easy Posting**: Simple form to create listings
- **Rich Filters**: Search by price, location, type
- **Direct Contact**: Message owners directly

### Messaging:
- **Real-time Ready**: Infrastructure for instant messaging
- **Conversation History**: All messages saved
- **User-friendly Interface**: Clean, intuitive design

---

## 📱 Mobile Responsive

The webapp works great on:
- 💻 Desktop (1920px+)
- 💻 Laptop (1366px+)
- 📱 Tablet (768px+)
- 📱 Mobile (375px+)

Test it by resizing your browser window!

---

## 🔧 Technical Details

### Built With:
- **React 18** - Modern UI library
- **TypeScript** - Type safety
- **React Router 7** - Navigation
- **Axios** - API calls
- **Vite** - Fast dev server

### API Integration:
- Base URL: `/api/v1` (proxied to http://localhost:3000)
- Authentication: JWT tokens in localStorage
- Auto-redirect on 401 errors
- Consistent error handling

---

## 🎉 Ready to Use!

Your Housemate web application is **fully functional** and ready for testing!

**Start Here**: http://localhost:3003

1. Register a new account
2. Create your profile
3. Explore all the features
4. Test the roommate matching
5. Try posting a listing
6. Send some messages

Everything is connected to your backend API and PostgreSQL database, so all data persists!

---

**Last Updated**: November 2025
**Version**: 1.0
**Status**: ✅ Production Ready

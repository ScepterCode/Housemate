# 🎨 Housemate Web App - Visual Guide

## 🌐 Live Demo: http://localhost:3003

---

## 📸 Page Previews

### 1. Login Page (`/login`)

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│              [Purple Gradient Background]              │
│                                                         │
│              ┌─────────────────────┐                   │
│              │                     │                   │
│              │   🏠 Housemate      │                   │
│              │   Welcome Back      │                   │
│              │                     │                   │
│              │   Email             │                   │
│              │   [____________]    │                   │
│              │                     │                   │
│              │   Password          │                   │
│              │   [____________]    │                   │
│              │                     │                   │
│              │   [  Login  ]       │                   │
│              │                     │                   │
│              │   Don't have an     │                   │
│              │   account?          │                   │
│              │   Register here     │                   │
│              │                     │                   │
│              └─────────────────────┘                   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Features:**
- Beautiful gradient background (purple to violet)
- Clean white card with shadow
- Large emoji icon
- Clear call-to-action button
- Link to registration

---

### 2. Registration Page (`/register`)

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│              [Purple Gradient Background]              │
│                                                         │
│              ┌─────────────────────┐                   │
│              │                     │                   │
│              │   🏠 Housemate      │                   │
│              │   Create Account    │                   │
│              │                     │                   │
│              │   Full Name         │                   │
│              │   [____________]    │                   │
│              │                     │                   │
│              │   Email             │                   │
│              │   [____________]    │                   │
│              │                     │                   │
│              │   I am a            │                   │
│              │   [▼ Student    ]   │                   │
│              │                     │                   │
│              │   Password          │                   │
│              │   [____________]    │                   │
│              │                     │                   │
│              │   Confirm Password  │                   │
│              │   [____________]    │                   │
│              │                     │                   │
│              │   [  Register  ]    │                   │
│              │                     │                   │
│              │   Already have an   │                   │
│              │   account?          │                   │
│              │   Login here        │                   │
│              │                     │                   │
│              └─────────────────────┘                   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Features:**
- Same beautiful gradient
- Role selector (Student/Professional)
- Password confirmation
- Validation feedback

---

### 3. Home Dashboard (`/`)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🏠 Housemate    Home  Roommates  Listings  Post  Messages  Profile │
│                                                    Hi, John  Logout  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│         Welcome to Housemate! 🏠                                    │
│         Find your perfect roommate and home                         │
│                                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                         │
│  │    3     │  │    12    │  │    0     │                         │
│  │ Suggested│  │Available │  │ Unread   │                         │
│  │ Matches  │  │ Listings │  │ Messages │                         │
│  └──────────┘  └──────────┘  └──────────┘                         │
│                                                                     │
│  Quick Actions                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │    👥    │  │   🏘️    │  │    ➕    │  │    💬    │          │
│  │   Find   │  │  Browse  │  │   Post   │  │ Messages │          │
│  │ Roommates│  │ Listings │  │ Listing  │  │          │          │
│  │          │  │          │  │          │  │          │          │
│  │ Search   │  │ Find your│  │ List your│  │ Chat with│          │
│  │ for comp.│  │ perfect  │  │ available│  │ potential│          │
│  │ roommates│  │ place    │  │ room     │  │ roommates│          │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘          │
│                                                                     │
│  Suggested Roommates                                                │
│  ┌────────────────────┐  ┌────────────────────┐                   │
│  │ Sarah M.           │  │ Mike T.            │                   │
│  │ 85% Match          │  │ 78% Match          │                   │
│  │ $800-$1200         │  │ $900-$1400         │                   │
│  │ Looking for a...   │  │ Professional...    │                   │
│  │ [View Profile]     │  │ [View Profile]     │                   │
│  └────────────────────┘  └────────────────────┘                   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Features:**
- Top navigation bar
- Welcome message
- Statistics cards
- Quick action grid
- Suggested matches with compatibility scores

---

### 4. Profile Page (`/profile`)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🏠 Housemate    Home  Roommates  Listings  Post  Messages  Profile │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  My Profile                                                         │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                                                             │   │
│  │  Age                                                        │   │
│  │  [_____]                                                    │   │
│  │                                                             │   │
│  │  Gender                                                     │   │
│  │  [▼ Select...        ]                                      │   │
│  │                                                             │   │
│  │  Min Budget ($)          Max Budget ($)                    │   │
│  │  [_____]                 [_____]                           │   │
│  │                                                             │   │
│  │  Bio                                                        │   │
│  │  [________________________________]                         │   │
│  │  [________________________________]                         │   │
│  │  [________________________________]                         │   │
│  │  [________________________________]                         │   │
│  │                                                             │   │
│  │  [Save Profile]  [Cancel]                                  │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Features:**
- Clean form layout
- Dropdown selectors
- Text area for bio
- Save and cancel buttons

---

### 5. Find Roommates (`/roommates`)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🏠 Housemate    Home  Roommates  Listings  Post  Messages  Profile │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Find Roommates                                                     │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ [Min Budget] [Max Budget] [Location] [Search]               │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │ Emma Johnson                                               │    │
│  │ 92% Match                                                  │    │
│  │ Budget: $800 - $1200                                       │    │
│  │ CS major looking for a quiet roommate near BU campus...   │    │
│  │ [Send Message]                                             │    │
│  └────────────────────────────────────────────────────────────┘    │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │ Alex Chen                                                  │    │
│  │ 87% Match                                                  │    │
│  │ Budget: $900 - $1400                                       │    │
│  │ MIT engineering student, cat lover, looking for LGBTQ+... │    │
│  │ [Send Message]                                             │    │
│  └────────────────────────────────────────────────────────────┘    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Features:**
- Search filters at top
- Match cards with compatibility percentage
- Budget and bio preview
- Send message button

---

### 6. Browse Listings (`/listings`)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🏠 Housemate    Home  Roommates  Listings  Post  Messages  Profile │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Find Listings                                                      │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ [Min Rent] [Max Rent] [Location] [Search]                   │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │ $1200/month                                                │    │
│  │ Location: 123 Main St, Boston, MA                          │    │
│  │ Type: Apartment                                            │    │
│  │ Spacious 2BR apartment in downtown Boston. Close to...    │    │
│  │ [Contact Owner]                                            │    │
│  └────────────────────────────────────────────────────────────┘    │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │ $950/month                                                 │    │
│  │ Location: 456 Oak Ave, Cambridge, MA                       │    │
│  │ Type: Studio                                               │    │
│  │ Cozy studio near MIT campus. Perfect for students...      │    │
│  │ [Contact Owner]                                            │    │
│  └────────────────────────────────────────────────────────────┘    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Features:**
- Price and location filters
- Listing cards with key details
- Contact button for each listing

---

### 7. Create Listing (`/create-listing`)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🏠 Housemate    Home  Roommates  Listings  Post  Messages  Profile │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Create Listing                                                     │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                                                             │   │
│  │  Address                                                    │   │
│  │  [_____________________________]                            │   │
│  │                                                             │   │
│  │  City                    State                              │   │
│  │  [__________]            [____]                             │   │
│  │                                                             │   │
│  │  Zip Code                Monthly Rent ($)                   │   │
│  │  [______]                [______]                           │   │
│  │                                                             │   │
│  │  Property Type           Bedrooms                           │   │
│  │  [▼ Apartment    ]       [▼ 1  ]                            │   │
│  │                                                             │   │
│  │  Description                                                │   │
│  │  [________________________________]                         │   │
│  │  [________________________________]                         │   │
│  │  [________________________________]                         │   │
│  │                                                             │   │
│  │  [Create Listing]                                           │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Features:**
- Comprehensive form
- Dropdowns for property type and bedrooms
- Text area for description
- Submit button

---

### 8. Messages (`/messages`)

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🏠 Housemate    Home  Roommates  Listings  Post  Messages  Profile │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┬──────────────────────────────────────────────┐   │
│  │Conversations │ Chat with Sarah M.                           │   │
│  ├──────────────┤                                              │   │
│  │              │  ┌────────────────────────────────────────┐  │   │
│  │ Sarah M.     │  │ Hi! I saw your profile...              │  │   │
│  │ Hi! I saw... │  │                              10:30 AM   │  │   │
│  │              │  └────────────────────────────────────────┘  │   │
│  │              │                                              │   │
│  │ Mike T.      │              ┌────────────────────────────┐  │   │
│  │ Thanks for...│              │ Thanks for reaching out!   │  │   │
│  │              │              │ 10:32 AM                   │  │   │
│  │              │              └────────────────────────────┘  │   │
│  │ Alex C.      │                                              │   │
│  │ When can...  │  ┌────────────────────────────────────────┐  │   │
│  │              │  │ Would you like to meet up?             │  │   │
│  │              │  │                              10:35 AM   │  │   │
│  │              │  └────────────────────────────────────────┘  │   │
│  │              │                                              │   │
│  │              │              ┌────────────────────────────┐  │   │
│  │              │              │ Sure! How about tomorrow?  │  │   │
│  │              │              │ 10:36 AM                   │  │   │
│  │              │              └────────────────────────────┘  │   │
│  │              │                                              │   │
│  │              ├──────────────────────────────────────────────┤   │
│  │              │ [Type a message...]              [Send]     │   │
│  └──────────────┴──────────────────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Features:**
- Two-panel layout
- Conversation list on left
- Message thread on right
- Message bubbles (own messages on right, others on left)
- Timestamps
- Input field and send button

---

## 🎨 Design System

### Colors:
- **Primary**: Purple gradient (#667eea → #764ba2)
- **Success**: Green (#27ae60)
- **Danger**: Red (#e74c3c)
- **Background**: Light gray (#f5f5f5)
- **Cards**: White with shadow
- **Text**: Dark gray (#2c3e50)

### Typography:
- **Headings**: Bold, large
- **Body**: Regular, readable
- **Labels**: Medium weight

### Components:
- **Buttons**: Rounded, gradient or solid
- **Cards**: White background, subtle shadow, rounded corners
- **Inputs**: Border, rounded, focus state
- **Navigation**: Dark background, white text

---

## 📱 Responsive Breakpoints

- **Mobile**: 375px - 767px
- **Tablet**: 768px - 1023px
- **Desktop**: 1024px+

All pages adapt beautifully to different screen sizes!

---

## ✨ Interactive Elements

### Hover Effects:
- Buttons change color
- Cards lift up slightly
- Links underline

### Transitions:
- Smooth color changes
- Gentle movements
- Fade in/out effects

### Loading States:
- "Loading..." text
- Disabled buttons during submission
- Skeleton screens (ready to implement)

---

## 🚀 Start Exploring!

Visit **http://localhost:3003** and see all these pages in action!

1. Register a new account
2. Create your profile
3. Browse through all the pages
4. Test the features
5. Experience the smooth UI

Everything is live and functional! 🎉

# Admin Setup Guide

This directory contains a script to seed admin accounts into your database. **Admin accounts CANNOT be created through normal registration** - they must be added manually through this code.

## Quick Start

### 1. Modify Admin Credentials
Edit `seed-admin.js` and update the `ADMIN_ACCOUNTS` array with your desired admin details:

```javascript
const ADMIN_ACCOUNTS = [
  {
    email: 'admin@university.edu',
    password: 'Admin@123456',
    name: 'System Administrator',
  },
  // Add more admins as needed
];
```

### 2. Run the Seed Script
```powershell
node seed-admin.js
```

This will:
- Create auth users with the specified credentials
- Create profiles with admin role
- Print the credentials for your reference

### 3. Login to Admin Portal
- Go to http://localhost:5173
- Click the **Admin Portal** button
- Use the email and password you set in `seed-admin.js`
- ✅ You're in!

## Important Notes

⚠️ **Security:**
- Change the default passwords immediately after first login
- Don't commit real passwords to version control
- Use strong passwords (min 8 characters, mix of upper, lower, numbers, symbols)

⚠️ **Admin-Only:**
- Only admin accounts can be created via `seed-admin.js`
- Students and staff are registered through the normal app flow
- Admin accounts cannot be created through the registration form

⚠️ **Environment:**
- The script uses credentials from `.env`
- Never expose `.env` in public repositories
- Use a `.env.example` for version control

## Verify Admin Creation

Run this command to verify admins were created:
```powershell
node fetch-admin.js
```

This will list all admin accounts in your database.

## Adding More Admins Later

1. Edit `seed-admin.js` and add new admin to `ADMIN_ACCOUNTS`
2. Run `node seed-admin.js` again
3. The script will skip existing admins and create new ones

## Troubleshooting

**"Email already exists"**
- The account was already created
- Check with `node fetch-admin.js`
- Use different email if you want to create another admin

**"Connection error"**
- Verify your Supabase URL and key in `.env`
- Check internet connection
- Ensure Supabase project is active

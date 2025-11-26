# Deployment Guide - Smart Campus Complaint Management System

## Quick Deploy to GitHub Pages

### Step 1: Prepare Files
Ensure you have these files ready:
- index.html
- style.css
- script.js
- email-setup.md
- README.md

### Step 2: GitHub Pages Deployment
1. **Create GitHub Account**: Go to github.com and sign up
2. **Create Repository**: 
   - Click "New repository"
   - Name: `smart-campus-complaints`
   - Make it public
   - Initialize with README
3. **Upload Files**:
   - Click "uploading an existing file"
   - Drag all your project files
   - Commit changes
4. **Enable Pages**:
   - Go to Settings tab
   - Scroll to "Pages" section
   - Source: "Deploy from a branch"
   - Branch: "main"
   - Click Save
5. **Access Your Site**:
   - URL: `https://yourusername.github.io/smart-campus-complaints`
   - Takes 5-10 minutes to go live

## Alternative: Netlify (Fastest)

### One-Click Deploy
1. Go to [netlify.com](https://netlify.com)
2. Drag your project folder to the deploy area
3. Get instant URL (no signup required)
4. Example: `https://amazing-site-123.netlify.app`

## Test Credentials for Public Use

### Students
- **ID**: `student123` | **Password**: `pass123`
- **ID**: `student456` | **Password**: `student456`

### Staff
- **ID**: `staff456` | **Password**: `staff123`

### Admin
- **ID**: `admin` | **Password**: `admin123`

## Features Available Online
✅ User Authentication (Student/Staff/Admin)
✅ Complaint Submission with File Upload
✅ Real-time Notifications
✅ Student History Dashboard
✅ Category Management
✅ Admin Panel with Filters
✅ Mobile Responsive Design

## Important Notes
- All data stored in browser localStorage
- File uploads work (stored as base64)
- Email notifications require EmailJS setup
- Works on all modern browsers
- Mobile-friendly interface

## Sample URLs After Deployment
- **GitHub Pages**: `https://yourusername.github.io/smart-campus-complaints`
- **Netlify**: `https://smart-campus-complaints.netlify.app`
- **Vercel**: `https://smart-campus-complaints.vercel.app`

## Share Your Website
Once deployed, anyone can access your complaint management system using the public URL!
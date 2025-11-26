// Global variables
let complaints = JSON.parse(localStorage.getItem('complaints')) || [];
let complaintCounter = parseInt(localStorage.getItem('complaintCounter')) || 1;
let currentUser = null;
let uploadedFiles = [];
let categories = JSON.parse(localStorage.getItem('categories')) || [
    { id: 1, name: 'Infrastructure', description: 'Building, facilities, maintenance issues' },
    { id: 2, name: 'Food Services', description: 'Cafeteria, food quality, hygiene' },
    { id: 3, name: 'Academic', description: 'Classes, faculty, curriculum issues' },
    { id: 4, name: 'Transport', description: 'Campus transport, parking issues' },
    { id: 5, name: 'Hostel', description: 'Accommodation, hostel facilities' },
    { id: 6, name: 'Other', description: 'General complaints' }
];
let categoryCounter = parseInt(localStorage.getItem('categoryCounter')) || 7;

// User credentials (in real app, this would be in a secure database)
const users = {
    'student123': { password: 'pass123', type: 'student', name: 'John Doe', email: 'john@campus.edu' },
    'staff456': { password: 'staff123', type: 'staff', name: 'Jane Smith', email: 'jane@campus.edu' },
    'admin': { password: 'admin123', type: 'admin', name: 'Admin User', email: 'admin@campus.edu' }
};

// Initialize EmailJS
emailjs.init('YOUR_PUBLIC_KEY'); // Replace with your EmailJS public key

// Tab switching
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

// Submit complaint
document.getElementById('complaintForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (!currentUser) {
        showNotification('Access Denied', 'Please login first', 'error');
        return;
    }
    
    const complaint = {
        id: 'CMP' + String(complaintCounter).padStart(4, '0'),
        studentId: document.getElementById('studentId').value,
        studentName: document.getElementById('studentName').value,
        email: document.getElementById('email').value,
        category: document.getElementById('category').value,
        description: document.getElementById('description').value,
        attachments: [...uploadedFiles],
        submittedBy: currentUser.id,
        status: 'pending',
        dateSubmitted: new Date().toLocaleDateString(),
        timeSubmitted: new Date().toLocaleTimeString()
    };
    
    complaints.push(complaint);
    complaintCounter++;
    
    localStorage.setItem('complaints', JSON.stringify(complaints));
    localStorage.setItem('complaintCounter', complaintCounter.toString());
    
    // Send email notification
    sendEmailNotification(complaint, 'new');
    
    showNotification('Complaint Submitted', `Your complaint ID is: ${complaint.id}`, 'success');
    this.reset();
    uploadedFiles = [];
    document.getElementById('filePreview').innerHTML = '';
});

// Search complaints
function searchComplaints() {
    const studentId = document.getElementById('searchId').value;
    const userComplaints = complaints.filter(c => c.studentId === studentId);
    
    const display = document.getElementById('complaintsDisplay');
    
    if (userComplaints.length === 0) {
        display.innerHTML = '<p>No complaints found for this Student ID.</p>';
        return;
    }
    
    display.innerHTML = userComplaints.map(complaint => `
        <div class="complaint-card">
            <div class="complaint-header">
                <span class="complaint-id">ID: ${complaint.id}</span>
                <span class="status ${complaint.status}">${complaint.status.toUpperCase()}</span>
            </div>
            <p><strong>Category:</strong> ${complaint.category}</p>
            <p><strong>Description:</strong> ${complaint.description}</p>
            <p><strong>Submitted:</strong> ${complaint.dateSubmitted} at ${complaint.timeSubmitted}</p>
            ${complaint.attachments && complaint.attachments.length > 0 ? `
                <div class="attachment-list">
                    <strong>Attachments:</strong>
                    ${complaint.attachments.map(file => `
                        <span class="attachment-item" onclick="viewAttachment('${file.data}', '${file.name}')">
                            ${file.name}
                        </span>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Admin panel access
function adminLogin() {
    if (currentUser && (currentUser.type === 'admin' || currentUser.type === 'staff')) {
        document.getElementById('adminLogin').style.display = 'none';
        document.getElementById('adminPanel').style.display = 'block';
        loadAllComplaints();
    } else {
        showNotification('Access Denied', 'Admin/Staff access required', 'error');
    }
}

// Load all complaints for admin
function loadAllComplaints() {
    displayAdminComplaints(complaints);
    loadCategories();
}

// Update complaint status
function updateStatus(complaintId, newStatus) {
    const complaintIndex = complaints.findIndex(c => c.id === complaintId);
    if (complaintIndex !== -1) {
        const oldStatus = complaints[complaintIndex].status;
        complaints[complaintIndex].status = newStatus;
        localStorage.setItem('complaints', JSON.stringify(complaints));
        
        // Send email notification about status change
        sendEmailNotification(complaints[complaintIndex], 'status_update');
        
        loadAllComplaints();
        showNotification('Status Updated', `Complaint ${complaintId} marked as ${newStatus}`, 'success');
        
        // Show popup notification
        if (newStatus === 'resolved') {
            showNotification('Complaint Resolved', `Complaint ${complaintId} has been resolved!`, 'success', 7000);
        }
    }
}

// Delete complaint
function deleteComplaint(complaintId) {
    if (confirm('Are you sure you want to delete this complaint?')) {
        complaints = complaints.filter(c => c.id !== complaintId);
        localStorage.setItem('complaints', JSON.stringify(complaints));
        loadAllComplaints();
        showNotification('Complaint Deleted', `Complaint ${complaintId} has been deleted`, 'warning');
    }
}

// View attachment
function viewAttachment(data, name) {
    const newWindow = window.open();
    if (name.toLowerCase().includes('.pdf')) {
        newWindow.document.write(`<iframe src="${data}" width="100%" height="100%"></iframe>`);
    } else {
        newWindow.document.write(`<img src="${data}" style="max-width:100%; max-height:100%;" alt="${name}">`);
    }
    newWindow.document.title = name;
}

// Legacy show message function (replaced by showNotification)
function showMessage(message, type) {
    showNotification(type === 'success' ? 'Success' : 'Error', message, type);
}

// Login system
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const userId = document.getElementById('loginId').value;
    const password = document.getElementById('loginPassword').value;
    const userType = document.getElementById('userType').value;
    
    if (users[userId] && users[userId].password === password && users[userId].type === userType) {
        currentUser = { id: userId, ...users[userId] };
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        document.getElementById('welcomeUser').textContent = `Welcome, ${currentUser.name} (${currentUser.type})`;
        
        if (currentUser.type === 'admin' || currentUser.type === 'staff') {
            document.getElementById('adminTab').style.display = 'block';
            document.getElementById('categoriesTab').style.display = 'block';
        }
        
        if (currentUser.type === 'student') {
            document.getElementById('historyTab').style.display = 'block';
        }
        
        loadCategories();
        loadStudentHistory();
        
        showNotification('Login Successful', `Welcome back, ${currentUser.name}!`, 'success');
    } else {
        showNotification('Login Failed', 'Invalid credentials or user type', 'error');
    }
});

// Logout
function logout() {
    currentUser = null;
    uploadedFiles = [];
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('mainApp').style.display = 'none';
    document.getElementById('loginForm').reset();
    showNotification('Logged Out', 'You have been logged out successfully', 'success');
}

// File upload handling
function handleFileUpload(event) {
    const files = Array.from(event.target.files);
    const preview = document.getElementById('filePreview');
    
    files.forEach(file => {
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            showNotification('File Too Large', `${file.name} exceeds 5MB limit`, 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            const fileData = {
                name: file.name,
                type: file.type,
                data: e.target.result,
                size: file.size
            };
            
            uploadedFiles.push(fileData);
            
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            
            if (file.type.startsWith('image/')) {
                fileItem.innerHTML = `
                    <img src="${e.target.result}" alt="${file.name}">
                    <button class="file-remove" onclick="removeFile(${uploadedFiles.length - 1})">×</button>
                    <div>${file.name}</div>
                `;
            } else {
                fileItem.innerHTML = `
                    <div>📄 ${file.name}</div>
                    <button class="file-remove" onclick="removeFile(${uploadedFiles.length - 1})">×</button>
                `;
            }
            
            preview.appendChild(fileItem);
        };
        reader.readAsDataURL(file);
    });
}

function removeFile(index) {
    uploadedFiles.splice(index, 1);
    document.getElementById('filePreview').innerHTML = '';
    
    // Rebuild preview
    uploadedFiles.forEach((file, i) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        
        if (file.type.startsWith('image/')) {
            fileItem.innerHTML = `
                <img src="${file.data}" alt="${file.name}">
                <button class="file-remove" onclick="removeFile(${i})">×</button>
                <div>${file.name}</div>
            `;
        } else {
            fileItem.innerHTML = `
                <div>📄 ${file.name}</div>
                <button class="file-remove" onclick="removeFile(${i})">×</button>
            `;
        }
        
        document.getElementById('filePreview').appendChild(fileItem);
    });
}

// Notification system
function showNotification(title, message, type = 'info', duration = 5000) {
    const container = document.getElementById('notificationContainer');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    notification.innerHTML = `
        <div class="notification-header">
            <span class="notification-title">${title}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
        <div class="notification-body">${message}</div>
    `;
    
    container.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, duration);
}

// Email notification system
function sendEmailNotification(complaint, type = 'new') {
    const templateParams = {
        to_email: complaint.email,
        student_name: complaint.studentName,
        complaint_id: complaint.id,
        complaint_category: complaint.category,
        complaint_description: complaint.description,
        status: complaint.status,
        date: complaint.dateSubmitted
    };
    
    // Replace 'YOUR_SERVICE_ID' and 'YOUR_TEMPLATE_ID' with your EmailJS IDs
    emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams)
        .then(function(response) {
            console.log('Email sent successfully:', response);
        }, function(error) {
            console.log('Email failed:', error);
        });
}

// Category Management
function loadCategories() {
    const categorySelect = document.getElementById('category');
    const categoryFilter = document.getElementById('categoryFilter');
    const adminCategoryFilter = document.getElementById('adminCategoryFilter');
    
    // Clear existing options
    [categorySelect, categoryFilter, adminCategoryFilter].forEach(select => {
        if (select) {
            select.innerHTML = select.id === 'category' ? '<option value="">Select Category</option>' : '<option value="">All Categories</option>';
        }
    });
    
    // Add categories to dropdowns
    categories.forEach(cat => {
        [categorySelect, categoryFilter, adminCategoryFilter].forEach(select => {
            if (select) {
                const option = document.createElement('option');
                option.value = cat.name;
                option.textContent = cat.name;
                select.appendChild(option);
            }
        });
    });
    
    // Load categories list for management
    if (document.getElementById('categoriesList')) {
        loadCategoriesList();
    }
}

function loadCategoriesList() {
    const list = document.getElementById('categoriesList');
    list.innerHTML = categories.map(cat => `
        <div class="category-item">
            <div class="category-info">
                <h4>${cat.name}</h4>
                <p>${cat.description}</p>
            </div>
            <div class="category-actions">
                <button onclick="editCategory(${cat.id})" style="background: #f39c12;">Edit</button>
                <button onclick="deleteCategory(${cat.id})" style="background: #e74c3c;">Delete</button>
            </div>
        </div>
    `).join('');
    
    loadCategoryStats();
}

function addCategory() {
    const name = document.getElementById('newCategoryName').value.trim();
    const description = document.getElementById('newCategoryDesc').value.trim();
    
    if (!name) {
        showNotification('Error', 'Category name is required', 'error');
        return;
    }
    
    if (categories.find(cat => cat.name.toLowerCase() === name.toLowerCase())) {
        showNotification('Error', 'Category already exists', 'error');
        return;
    }
    
    const newCategory = {
        id: categoryCounter++,
        name: name,
        description: description || 'No description'
    };
    
    categories.push(newCategory);
    localStorage.setItem('categories', JSON.stringify(categories));
    localStorage.setItem('categoryCounter', categoryCounter.toString());
    
    document.getElementById('newCategoryName').value = '';
    document.getElementById('newCategoryDesc').value = '';
    
    loadCategories();
    showNotification('Success', 'Category added successfully', 'success');
}

function deleteCategory(id) {
    if (confirm('Are you sure you want to delete this category?')) {
        categories = categories.filter(cat => cat.id !== id);
        localStorage.setItem('categories', JSON.stringify(categories));
        loadCategories();
        showNotification('Success', 'Category deleted successfully', 'success');
    }
}

function loadCategoryStats() {
    const stats = document.getElementById('categoryStats');
    const categoryStats = {};
    
    categories.forEach(cat => {
        categoryStats[cat.name] = complaints.filter(c => c.category === cat.name).length;
    });
    
    stats.innerHTML = Object.entries(categoryStats).map(([name, count]) => `
        <div class="stat-item">
            <span>${name}</span>
            <span>${count} complaints</span>
        </div>
    `).join('');
}

// Student History
function loadStudentHistory() {
    if (currentUser && currentUser.type === 'student') {
        const userComplaints = complaints.filter(c => c.submittedBy === currentUser.id);
        
        // Update stats
        document.getElementById('totalComplaints').textContent = userComplaints.length;
        document.getElementById('pendingComplaints').textContent = userComplaints.filter(c => c.status === 'pending').length;
        document.getElementById('resolvedComplaints').textContent = userComplaints.filter(c => c.status === 'resolved').length;
        
        displayHistory(userComplaints);
    }
}

function displayHistory(complaintsToShow) {
    const display = document.getElementById('historyDisplay');
    
    if (complaintsToShow.length === 0) {
        display.innerHTML = '<p>No complaints found.</p>';
        return;
    }
    
    display.innerHTML = complaintsToShow.map(complaint => `
        <div class="complaint-card">
            <div class="complaint-header">
                <span class="complaint-id">ID: ${complaint.id}</span>
                <span class="status ${complaint.status}">${complaint.status.toUpperCase()}</span>
            </div>
            <p><strong>Category:</strong> ${complaint.category}</p>
            <p><strong>Description:</strong> ${complaint.description}</p>
            <p><strong>Submitted:</strong> ${complaint.dateSubmitted} at ${complaint.timeSubmitted}</p>
            ${complaint.attachments && complaint.attachments.length > 0 ? `
                <div class="attachment-list">
                    <strong>Attachments:</strong>
                    ${complaint.attachments.map(file => `
                        <span class="attachment-item" onclick="viewAttachment('${file.data}', '${file.name}')">
                            ${file.name}
                        </span>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `).join('');
}

function filterHistory() {
    const statusFilter = document.getElementById('statusFilter').value;
    const categoryFilter = document.getElementById('categoryFilter').value;
    
    let userComplaints = complaints.filter(c => c.submittedBy === currentUser.id);
    
    if (statusFilter) {
        userComplaints = userComplaints.filter(c => c.status === statusFilter);
    }
    
    if (categoryFilter) {
        userComplaints = userComplaints.filter(c => c.category === categoryFilter);
    }
    
    displayHistory(userComplaints);
}

function filterAdminComplaints() {
    const statusFilter = document.getElementById('adminStatusFilter').value;
    const categoryFilter = document.getElementById('adminCategoryFilter').value;
    
    let filteredComplaints = [...complaints];
    
    if (statusFilter) {
        filteredComplaints = filteredComplaints.filter(c => c.status === statusFilter);
    }
    
    if (categoryFilter) {
        filteredComplaints = filteredComplaints.filter(c => c.category === categoryFilter);
    }
    
    displayAdminComplaints(filteredComplaints);
}

function displayAdminComplaints(complaintsToShow) {
    const display = document.getElementById('allComplaints');
    
    if (complaintsToShow.length === 0) {
        display.innerHTML = '<p>No complaints found.</p>';
        return;
    }
    
    display.innerHTML = complaintsToShow.map(complaint => `
        <div class="complaint-card">
            <div class="complaint-header">
                <span class="complaint-id">ID: ${complaint.id}</span>
                <span class="status ${complaint.status}">${complaint.status.toUpperCase()}</span>
            </div>
            <p><strong>Student:</strong> ${complaint.studentName} (${complaint.studentId})</p>
            <p><strong>Email:</strong> ${complaint.email}</p>
            <p><strong>Category:</strong> ${complaint.category}</p>
            <p><strong>Description:</strong> ${complaint.description}</p>
            <p><strong>Submitted:</strong> ${complaint.dateSubmitted} at ${complaint.timeSubmitted}</p>
            ${complaint.attachments && complaint.attachments.length > 0 ? `
                <div class="attachment-list">
                    <strong>Attachments:</strong>
                    ${complaint.attachments.map(file => `
                        <span class="attachment-item" onclick="viewAttachment('${file.data}', '${file.name}')">
                            ${file.name}
                        </span>
                    `).join('')}
                </div>
            ` : ''}
            <div class="admin-actions">
                <button onclick="updateStatus('${complaint.id}', 'in-progress')">Mark In Progress</button>
                <button onclick="updateStatus('${complaint.id}', 'resolved')">Mark Resolved</button>
                <button onclick="deleteComplaint('${complaint.id}')" style="background: #e74c3c;">Delete</button>
            </div>
        </div>
    `).join('');
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    console.log('Smart Campus Complaint Management System loaded');
    loadCategories();
    showNotification('System Ready', 'Please login to continue', 'info');
});
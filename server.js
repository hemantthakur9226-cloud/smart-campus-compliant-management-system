const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('.'));

const DATA_FILE = 'complaints.json';

// Initialize data file
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ complaints: [], counter: 1 }));
}

// Get all complaints
app.get('/api/complaints', (req, res) => {
    const data = JSON.parse(fs.readFileSync(DATA_FILE));
    res.json(data.complaints);
});

// Get complaints by student ID
app.get('/api/complaints/:studentId', (req, res) => {
    const data = JSON.parse(fs.readFileSync(DATA_FILE));
    const userComplaints = data.complaints.filter(c => c.studentId === req.params.studentId);
    res.json(userComplaints);
});

// Submit new complaint
app.post('/api/complaints', (req, res) => {
    const data = JSON.parse(fs.readFileSync(DATA_FILE));
    
    const complaint = {
        id: 'CMP' + String(data.counter).padStart(4, '0'),
        ...req.body,
        status: 'pending',
        dateSubmitted: new Date().toLocaleDateString(),
        timeSubmitted: new Date().toLocaleTimeString()
    };
    
    data.complaints.push(complaint);
    data.counter++;
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true, complaint });
});

// Update complaint status
app.put('/api/complaints/:id/status', (req, res) => {
    const data = JSON.parse(fs.readFileSync(DATA_FILE));
    const complaintIndex = data.complaints.findIndex(c => c.id === req.params.id);
    
    if (complaintIndex === -1) {
        return res.status(404).json({ error: 'Complaint not found' });
    }
    
    data.complaints[complaintIndex].status = req.body.status;
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true });
});

// Delete complaint
app.delete('/api/complaints/:id', (req, res) => {
    const data = JSON.parse(fs.readFileSync(DATA_FILE));
    data.complaints = data.complaints.filter(c => c.id !== req.params.id);
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    res.json({ success: true });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
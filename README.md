# Gurukul Institute Website

A full-stack web application for Gurukul Technical & Non-Technical Coaching Institution, located in Chakdaha, West Bengal, India. The institute specializes in government job exam preparation including Railway, SSC, Bank, PSC, and Police recruitment exams.

## 🏫 About Gurukul

Gurukul is a premier coaching institute dedicated to helping students prepare for various government job examinations. Our experienced faculty members are currently serving in Railway, SSC, Bank, PSC, and Police departments, bringing real-world expertise to our teaching methodology.

## ✨ Features

- **Course Catalog**: Comprehensive listing of all available courses including Railway, SSC, Bank, PSC, Police, Technical, and Non-Technical exam preparation
- **Online Admission**: Easy-to-use admission form for prospective students
- **Certificate Verification**: Verify student certificates using unique verification codes
- **Responsive Design**: Mobile-friendly website that works across all devices
- **Contact Information**: Direct access to institute location, phone numbers, and social media
- **Facilities Overview**: Information about study materials, computer labs, and other amenities

## 🛠️ Tech Stack

- **Backend**: Node.js with built-in HTTP server
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Data Storage**: JSON file-based storage for submissions and verification records
- **Styling**: Custom CSS with responsive design

## 📋 Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

## 🚀 Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd gurukul-institute-site
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000`

## 📖 Usage

The application serves static files and handles form submissions. Key endpoints:

- `GET /` - Main website homepage
- `POST /submit-admission` - Handle admission form submissions
- `GET /verify/:code` - Certificate verification endpoint

## 📁 Project Structure

```
gurukul-institute-site/
├── server.js              # Main Node.js server
├── package.json           # Project dependencies and scripts
├── data/
│   └── submissions.json   # Stored admission submissions
└── public/
    ├── index.html         # Main HTML page
    ├── styles.css         # CSS stylesheets
    ├── app.js             # Client-side JavaScript
    └── assets/            # Images and other assets
```

## 🎓 Courses Offered

- **Railway Exam Preparation**: RRB NTPC, Group D, and other railway recruitment exams
- **SSC Exam Preparation**: CGL, CHSL, MTS, GD constable exams
- **Bank Exam Preparation**: IBPS, SBI, RBI banking exams
- **PSC & State Exams**: WBPSC and other state-level examinations
- **Police Exam Preparation**: WBP, KP, SI, Constable recruitment
- **Technical Job Exams**: Technical GK, trade-specific preparation
- **Non-Technical Job Exams**: Clerk, office assistant positions
- **Foundation Batch**: Basic preparation for beginners

## 📍 Location

Nabarun Samiti Playground, IHT Road, Lalpur, Chakdaha, West Bengal 741222, India

## 📞 Contact

- **Phone**: +91 97334 12345, +91 98765 43210
- **YouTube**: [@gurukule-tutor](https://youtube.com/@gurukule-tutor?si=1IttJD3J4OpFfIdS)
- **Location**: [View on Google Maps](https://www.google.com/maps/search/?api=1&query=Nabarun%20Samiti%20Playground%2C%20IHT%20Rd%2C%20Lalpur%2C%20Chakdaha%2C%20West%20Bengal%20741222)

## 🤝 Contributing

This is a private project for Gurukul Institute. For any suggestions or improvements, please contact the institute directly.

## 📄 License

This project is unlicensed and proprietary to Gurukul Institute.

## 🙏 Acknowledgments

- Built with Node.js for reliable server-side functionality
- Responsive design ensuring accessibility across devices
- Local data storage for simple deployment requirements
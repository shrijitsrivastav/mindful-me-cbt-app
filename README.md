# Mindful Me - CBT Therapy App v1

A production-ready Cognitive Behavioral Therapy (CBT) application with mood tracking, thought records, and breathing exercises. Built with vanilla HTML/CSS/JS and IndexedDB for offline storage.

## 🚀 Features

### Core Functionality
- **Mood Tracking** - Rate your mood (1-5 scale) with optional notes
- **CBT Thought Records** - Identify and reframe negative thoughts using CBT techniques
- **Breathing Exercises** - 4-7-8 breathing technique for anxiety reduction
- **Progress Dashboard** - Visual statistics and recent activity
- **Offline Storage** - IndexedDB for local data persistence
- **Export Options** - JSON, PDF, and therapist-friendly reports

### Technical Highlights
- **Zero Dependencies** - No frameworks, pure vanilla JavaScript
- **Offline-First** - Works without internet connection
- **Privacy-Focused** - All data stored locally on device
- **Mobile-Responsive** - Optimized for phones and tablets
- **Export Capabilities** - PDF generation for therapist sharing
- **Cross-Browser** - Works on modern browsers (Chrome, Firefox, Safari, Edge)

## 📦 Installation

### Quick Start
1. Clone this repository
2. Open `index.html` in your web browser
3. Start tracking immediately - no setup required!

### Local Development
```bash
# Clone the repo
git clone https://github.com/yourusername/cbt-therapy-app.git

# Navigate to the app directory
cd cbt-therapy-app

# Open in browser (no server required!)
open index.html  # macOS
start index.html # Windows
xdg-open index.html # Linux
```

### Optional: Serve with local server
```bash
# Using Python
python3 -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Then visit: http://localhost:8000
```

## 🧠 How to Use

### Mood Tracking
1. Click "Mood Tracker" in the navigation
2. Select your current mood (1 = Very Bad, 5 = Excellent)
3. Add optional notes about what's affecting your mood
4. Click "Save Mood Entry"
5. View your mood history in the list below

### CBT Thought Records
1. Click "Thought Records" in the navigation
2. Fill in the 5 thought record sections:
   - **Trigger**: What situation triggered the thought?
   - **Automatic Thought**: What negative thought came up?
   - **Challenge**: Question the thought (checkboxes help)
   - **Reframe**: What's a more balanced view?
   - **Mood After**: How do you feel now?
3. Click "Save Thought Record"
4. Review your progress in the history list

### Breathing Exercises
1. Click "Breathing" in the navigation
2. Click "Start Exercise"
3. Follow the animation:
   - **4 seconds**: Breathe in through your nose
   - **7 seconds**: Hold your breath
   - **8 seconds**: Exhale through your mouth
4. Repeat for 8 cycles (or stop anytime)

### Dashboard
1. Click "Dashboard" to see:
   - Today's mood rating
   - Total number of entries
   - Tracking streak
   - Recent activity
2. Export your data for backup or therapist review

## 📊 Data Export

### JSON Export
- Full database backup
- All entries preserved
- Can be imported later (future feature)

### PDF Export
- Professional report format
- Recent entries included
- Good for personal records

### Therapist Report
- Confidential document for therapist review
- Summary statistics included
- Recent thought records
- Space for therapist notes

## 🔒 Privacy & Security

- **Local-Only Storage**: All data stays on your device
- **No Cloud Sync**: No data is sent to external servers
- **No Account Required**: Get started immediately
- **Browser-Based**: Nothing to install
- **Control Your Data**: Delete anytime by clearing browser data

## 🌐 Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 📱 Responsive Design

- **Desktop**: Full-featured dashboard with sidebar navigation
- **Tablet**: Optimized layout with touch-friendly controls
- **Mobile**: Vertical navigation, full-screen sections

## 🎨 Design Principles

- **Calming Colors**: Blues, greens, soft gradients
- **Clear Typography**: Large, readable fonts
- **Simple Navigation**: Intuitive menu system
- **Minimal Distractions**: Focus on therapeutic exercises
- **Accessible**: High contrast, large touch targets

## 🔄 Data Structure

### Mood Entry
```json
{
  "id": 1,
  "date": "2026-03-18T01:00:00.000Z",
  "mood": 4,
  "notes": "Had a productive day at work"
}
```

### Thought Entry
```json
{
  "id": 1,
  "date": "2026-03-18T01:00:00.000Z",
  "trigger": "Meeting with boss",
  "automatic": "They're going to fire me",
  "challenges": ["Evidence against", "Friend perspective"],
  "challengeText": "I've received positive feedback",
  "reframe": "My boss wants to help me improve",
  "moodAfter": 4
}
```

## 🚀 Future Enhancements

- Dark mode toggle
- Streak gamification
- Mood trend graphs
- Thought record templates
- Goal setting and tracking
- Custom breathing durations
- Sound alerts for breathing
- Data import
- Cloud sync option (optional)
- Multi-language support

## 📄 License

MIT License - Feel free to use for personal or professional use.

## 🤝 Contributing

Contributions welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## 📞 Support

For issues, questions, or support, please open an issue on GitHub.

---

**Built with ❤️ for mental wellness**  
© 2026 Mindful Me - CBT Therapy App

# BigQuery Release Notes Explorer

An interactive web application built with **Python Flask** and **Vanilla Web Technologies** (HTML5, JavaScript, and CSS3) that fetches, parses, and formats the official Google Cloud BigQuery Release Notes.

## Features

1. **Dashboard Overview**: Displays quick counters of total notes, features, announcements, issues, and deprecations.
2. **Atom Feed Parsing**: Fetches the official XML Atom feed, caches it locally for 1 hour to ensure fast load times and offline support, and splits day-level release notes into individual items.
3. **Advanced Filtering**:
   - Filter by release categories (Features, Announcements, Issues, Deprecations).
   - Filter by timeframes (Last 7 Days, Last 30 Days, Last 90 Days).
   - Real-time search with visual keyword highlighting on match.
4. **Interactive Timeline**: Clean timeline cards with micro-animations, theme-aware badge coloring, and modal detailed view.
5. **Exports & Snippets**:
   - Copy a release note snippet formatted as Markdown with a single click.
   - Export filtered notes directly as JSON or CSV files.
6. **Twitter Composer & Mockup Preview**: Edit release notes before tweeting inside a custom composer equipped with a 280-character count tracker and a live Twitter post mockup card.
7. **Theme Management**: Smooth toggle between light and dark modes with persistent local storage.

## Project Structure

```text
├── app.py                  # Flask server and XML parser
├── requirements.txt        # Python dependencies
├── README.md               # Instructions & overview
├── templates/
│   └── index.html          # Core dashboard layout
└── static/
    ├── css/
    │   └── styles.css      # Custom styles and dark/light variables
    └── js/
        └── main.js         # Fetch, search, filter, and UI rendering logic
```

## Setup Instructions

### 1. Install Dependencies

First, ensure you have Python 3 installed. Then install Flask:

```bash
pip install -r requirements.txt
```

### 2. Run the Application

Start the Flask server:

```bash
python app.py
```

By default, the application will run on [http://127.0.0.1:5000](http://127.0.0.1:5000). Open this URL in your web browser.

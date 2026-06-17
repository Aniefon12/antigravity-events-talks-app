import os
import json
import time
import urllib.request
import xml.etree.ElementTree as ET
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

CACHE_FILE = 'release_notes_cache.json'
CACHE_EXPIRY = 3600  # 1 hour
FEED_URL = 'https://docs.cloud.google.com/feeds/bigquery-release-notes.xml'

def fetch_and_parse_feed():
    try:
        req = urllib.request.Request(
            FEED_URL,
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            xml_data = response.read()
            
        root = ET.fromstring(xml_data)
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        
        entries = []
        for entry in root.findall('atom:entry', ns):
            title = entry.find('atom:title', ns)
            updated = entry.find('atom:updated', ns)
            link_el = entry.find('atom:link[@rel="alternate"]', ns)
            content_el = entry.find('atom:content', ns)
            
            title_text = title.text if title is not None else 'Unknown Date'
            updated_text = updated.text if updated is not None else ''
            link_href = link_el.attrib.get('href') if link_el is not None else ''
            content_text = content_el.text if content_el is not None else ''
            
            entries.append({
                'title': title_text,
                'updated': updated_text,
                'link': link_href,
                'content': content_text
            })
            
        # Write to cache file
        cache_data = {
            'timestamp': time.time(),
            'entries': entries
        }
        with open(CACHE_FILE, 'w', encoding='utf-8') as f:
            json.dump(cache_data, f, ensure_ascii=False, indent=2)
            
        return entries, "fresh"
    except Exception as e:
        print(f"Error fetching feed: {e}")
        # Try to read from cache if network fails
        if os.path.exists(CACHE_FILE):
            try:
                with open(CACHE_FILE, 'r', encoding='utf-8') as f:
                    cache_data = json.load(f)
                    return cache_data['entries'], "cached_fallback"
            except Exception as cache_err:
                print(f"Error reading cache: {cache_err}")
        return [], f"error: {str(e)}"

def get_release_notes(force_refresh=False):
    # Check if cache exists and is fresh
    if not force_refresh and os.path.exists(CACHE_FILE):
        try:
            with open(CACHE_FILE, 'r', encoding='utf-8') as f:
                cache_data = json.load(f)
                # If cache is not expired
                if time.time() - cache_data.get('timestamp', 0) < CACHE_EXPIRY:
                    return cache_data['entries'], "cached"
        except Exception as e:
            print(f"Error reading cache, will re-fetch: {e}")
            
    return fetch_and_parse_feed()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/release-notes')
def api_release_notes():
    force_refresh = request.args.get('refresh', 'false').lower() == 'true'
    entries, status = get_release_notes(force_refresh=force_refresh)
    return jsonify({
        'status': status,
        'count': len(entries),
        'entries': entries
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)

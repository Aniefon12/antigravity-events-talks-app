// State Management
let rawEntries = [];
let releaseItems = [];
let filteredItems = [];

const state = {
    search: '',
    category: 'All',
    timeframe: 'all',
    sort: 'desc'
};

// DOM Elements
const notesContainer = document.getElementById('notes-container');
const loadingState = document.getElementById('loading-state');
const emptyState = document.getElementById('empty-state');
const refreshBtn = document.getElementById('refresh-btn');
const themeToggleBtn = document.getElementById('theme-toggle');
const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');

// Stats Elements
const statTotal = document.getElementById('stat-total');
const statFeatures = document.getElementById('stat-features');
const statAnnouncements = document.getElementById('stat-announcements');
const statIssues = document.getElementById('stat-issues');
const statDeprecations = document.getElementById('stat-deprecations');

// Filter Pills
const categoryPillsContainer = document.getElementById('category-pills');
const timePillsContainer = document.getElementById('time-pills');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search-btn');
const sortSelect = document.getElementById('sort-select');

// Stats Cards Filter Binding
const statCardFeature = document.getElementById('stat-card-feature');
const statCardAnnouncement = document.getElementById('stat-card-announcement');
const statCardIssue = document.getElementById('stat-card-issue');
const statCardDeprecation = document.getElementById('stat-card-deprecation');

// Active Filters Bar
const activeFiltersBar = document.getElementById('active-filters-bar');
const activeFiltersText = document.getElementById('active-filters-text');
const resetFiltersBtn = document.getElementById('reset-filters-btn');
const emptyResetBtn = document.getElementById('empty-reset-btn');

// Export controls
const exportJsonBtn = document.getElementById('export-json-btn');
const exportCsvBtn = document.getElementById('export-csv-btn');

// Detail Modal
const detailModal = document.getElementById('detail-modal');
const modalBadge = document.getElementById('modal-badge');
const modalDate = document.getElementById('modal-date');
const modalContent = document.getElementById('modal-content');
const modalClose = document.getElementById('modal-close');
const modalCopyMd = document.getElementById('modal-copy-md');
const modalSourceLink = document.getElementById('modal-source-link');
const modalTweet = document.getElementById('modal-tweet');

// Twitter Composer Modal elements
const tweetModal = document.getElementById('tweet-modal');
const tweetTextarea = document.getElementById('tweet-textarea');
const tweetCharCount = document.getElementById('tweet-char-count');
const twitterPreviewText = document.getElementById('twitter-preview-text');
const tweetModalClose = document.getElementById('tweet-modal-close');
const tweetModalCancel = document.getElementById('tweet-modal-cancel');
const tweetModalSend = document.getElementById('tweet-modal-send');
const linkCardTitle = document.getElementById('link-card-title');
const scrollToTopBtn = document.getElementById('scroll-to-top-btn');

// Active modal release item reference
let activeModalItem = null;

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupEventListeners();
    fetchReleaseNotes();
});

// Setup Event Listeners
function setupEventListeners() {
    refreshBtn.addEventListener('click', () => fetchReleaseNotes(true));
    themeToggleBtn.addEventListener('click', toggleTheme);
    
    // Search Listener
    searchInput.addEventListener('input', (e) => {
        state.search = e.target.value.trim();
        clearSearchBtn.style.display = state.search ? 'flex' : 'none';
        applyFilters();
    });
    
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        state.search = '';
        clearSearchBtn.style.display = 'none';
        applyFilters();
    });
    
    // Sort Select
    sortSelect.addEventListener('change', (e) => {
        state.sort = e.target.value;
        applyFilters();
    });

    // Category Pill Filters
    categoryPillsContainer.addEventListener('click', (e) => {
        const pill = e.target.closest('.pill');
        if (!pill) return;
        
        // Remove active class from siblings
        categoryPillsContainer.querySelectorAll('.pill').forEach(btn => btn.classList.remove('active'));
        pill.classList.add('active');
        
        state.category = pill.dataset.filter;
        updateStatsCardsHighlights();
        applyFilters();
    });

    // Stat Cards Filter trigger
    const bindStatCard = (card, category) => {
        card.addEventListener('click', () => {
            // Update active pill in category filters
            categoryPillsContainer.querySelectorAll('.pill').forEach(btn => {
                if (btn.dataset.filter === category) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            state.category = category;
            updateStatsCardsHighlights();
            applyFilters();
            
            // Smooth scroll to controls panel if viewport is small
            if (window.innerWidth < 768) {
                document.querySelector('.controls-panel').scrollIntoView({ behavior: 'smooth' });
            }
        });
    };
    bindStatCard(statCardFeature, 'Feature');
    bindStatCard(statCardAnnouncement, 'Announcement');
    bindStatCard(statCardIssue, 'Issue');
    bindStatCard(statCardDeprecation, 'Deprecation');
    
    // Timeframe Pill Filters
    timePillsContainer.addEventListener('click', (e) => {
        const pill = e.target.closest('.pill');
        if (!pill) return;
        
        timePillsContainer.querySelectorAll('.pill').forEach(btn => btn.classList.remove('active'));
        pill.classList.add('active');
        
        state.timeframe = pill.dataset.time;
        applyFilters();
    });
    
    // Reset Filter Buttons
    const resetAllFilters = () => {
        // Reset Search
        searchInput.value = '';
        state.search = '';
        clearSearchBtn.style.display = 'none';
        
        // Reset Category Pills
        categoryPillsContainer.querySelectorAll('.pill').forEach(btn => {
            if (btn.dataset.filter === 'All') btn.classList.add('active');
            else btn.classList.remove('active');
        });
        state.category = 'All';
        updateStatsCardsHighlights();
        
        // Reset Time pills
        timePillsContainer.querySelectorAll('.pill').forEach(btn => {
            if (btn.dataset.time === 'all') btn.classList.add('active');
            else btn.classList.remove('active');
        });
        state.timeframe = 'all';
        
        // Reset Sort
        sortSelect.value = 'desc';
        state.sort = 'desc';
        
        applyFilters();
        showToast('Filters cleared', 'info');
    };
    
    resetFiltersBtn.addEventListener('click', resetAllFilters);
    emptyResetBtn.addEventListener('click', resetAllFilters);
    
    // Export Actions
    exportJsonBtn.addEventListener('click', exportToJSON);
    exportCsvBtn.addEventListener('click', exportToCSV);
    
    // Modal Close
    modalClose.addEventListener('click', closeModal);
    detailModal.addEventListener('click', (e) => {
        if (e.target === detailModal) closeModal();
    });
    
    // Modal Actions
    modalCopyMd.addEventListener('click', copyModalMarkdown);
    modalTweet.addEventListener('click', () => tweetReleaseItem(activeModalItem));

    // Twitter Composer Actions
    tweetModalClose.addEventListener('click', closeTweetModal);
    tweetModalCancel.addEventListener('click', closeTweetModal);
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) closeTweetModal();
    });
    tweetTextarea.addEventListener('input', updateTweetPreview);
    tweetModalSend.addEventListener('click', sendTweet);

    // Scroll to Top Actions
    window.addEventListener('scroll', handleWindowScroll);
    scrollToTopBtn.addEventListener('click', scrollToTop);
}

// Fetch Release Notes from API
async function fetchReleaseNotes(forceRefresh = false) {
    showLoading(true);
    
    // Animate sync button
    const refreshIcon = refreshBtn.querySelector('i');
    if (refreshIcon) refreshIcon.classList.add('icon-spin-hover');
    
    try {
        const url = forceRefresh ? '/api/release-notes?refresh=true' : '/api/release-notes';
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const data = await response.json();
        rawEntries = data.entries || [];
        
        // Update sync status indicator
        updateSyncStatus(data.status);
        
        // Parse and split atom content entries
        releaseItems = parseReleaseNotes(rawEntries);
        
        // Calculate dynamic total counts
        calculateStats(releaseItems);
        
        // Render Note List
        applyFilters();
        
        if (forceRefresh) {
            showToast('Feed successfully synchronized', 'success');
        }
    } catch (error) {
        console.error('Error fetching release notes:', error);
        updateSyncStatus('error');
        showToast('Failed to connect to backend feed. Using offline fallback.', 'error');
        
        // Hide loading and show empty if no items
        showLoading(false);
        if (releaseItems.length === 0) {
            notesContainer.innerHTML = '';
            emptyState.style.display = 'flex';
        }
    } finally {
        if (refreshIcon) refreshIcon.classList.remove('icon-spin-hover');
    }
}

// Show/Hide Loading Indicator
function showLoading(isLoading) {
    if (isLoading) {
        loadingState.style.display = 'flex';
        notesContainer.style.display = 'none';
        emptyState.style.display = 'none';
    } else {
        loadingState.style.display = 'none';
        notesContainer.style.display = 'flex';
    }
}

// Update the Top-Right Sync indicator UI
function updateSyncStatus(status) {
    statusDot.className = 'status-indicator-dot';
    
    if (status === 'fresh') {
        statusDot.classList.add('fresh');
        statusText.textContent = 'Live Feed (Synced)';
    } else if (status === 'cached') {
        statusDot.classList.add('cached');
        statusText.textContent = 'Cached Feed';
    } else if (status === 'cached_fallback') {
        statusDot.classList.add('cached');
        statusText.textContent = 'Offline (Cached)';
    } else if (status.startsWith('error')) {
        statusDot.classList.add('error');
        statusText.textContent = 'Connection Error';
    } else {
        statusDot.classList.add('cached');
        statusText.textContent = 'Updated';
    }
}

// Parse Atom entries and split them into separate release items based on <h3>
function parseReleaseNotes(entries) {
    const parsedItems = [];
    const parser = new DOMParser();
    
    entries.forEach(entry => {
        const doc = parser.parseFromString(entry.content, 'text/html');
        const children = Array.from(doc.body.children);
        
        let currentCategory = null;
        let currentElements = [];
        
        // Helper to construct a single release item object
        const flushItem = () => {
            if (currentElements.length > 0) {
                const tempDiv = document.createElement('div');
                currentElements.forEach(el => tempDiv.appendChild(el.cloneNode(true)));
                
                // Categories should map to known tags, default to General/Announcement
                let cat = currentCategory ? currentCategory.trim() : 'Announcement';
                // Normalize casing and clean up plurals or common variants
                if (/feature/i.test(cat)) cat = 'Feature';
                else if (/announcement/i.test(cat)) cat = 'Announcement';
                else if (/issue/i.test(cat) || /bug/i.test(cat)) cat = 'Issue';
                else if (/deprecation/i.test(cat) || /warning/i.test(cat)) cat = 'Deprecation';
                else if (/beta/i.test(cat)) cat = 'Feature'; // Treat Beta as Feature
                else cat = 'General';
                
                parsedItems.push({
                    id: Math.random().toString(36).substr(2, 9),
                    date: entry.title,
                    updated: entry.updated,
                    link: entry.link,
                    category: cat,
                    originalCategory: currentCategory || 'Announcement',
                    html: tempDiv.innerHTML,
                    text: tempDiv.textContent.trim() || ''
                });
                currentElements = [];
            }
        };
        
        // If there are no H3 tags, treat the entire text content as an Announcement
        const hasH3 = children.some(el => el.tagName === 'H3');
        if (!hasH3) {
            parsedItems.push({
                id: Math.random().toString(36).substr(2, 9),
                date: entry.title,
                updated: entry.updated,
                link: entry.link,
                category: 'Announcement',
                originalCategory: 'Announcement',
                html: entry.content,
                text: doc.body.textContent.trim() || ''
            });
        } else {
            children.forEach(el => {
                if (el.tagName === 'H3') {
                    flushItem();
                    currentCategory = el.textContent.trim();
                } else {
                    if (currentCategory === null) {
                        currentCategory = 'Announcement'; // Elements before first H3
                    }
                    currentElements.push(el);
                }
            });
            flushItem();
        }
    });
    
    return parsedItems;
}

// Compute Statistics for Stats Grid Dashboard
function calculateStats(items) {
    const counts = {
        All: items.length,
        Feature: 0,
        Announcement: 0,
        Issue: 0,
        Deprecation: 0
    };
    
    items.forEach(item => {
        if (counts[item.category] !== undefined) {
            counts[item.category]++;
        }
    });
    
    // Update DOM counts with nice count-up animation or text
    statTotal.textContent = counts.All;
    statFeatures.textContent = counts.Feature;
    statAnnouncements.textContent = counts.Announcement;
    statIssues.textContent = counts.Issue;
    statDeprecations.textContent = counts.Deprecation;
}

// Update Visual styles on stat cards based on active filter
function updateStatsCardsHighlights() {
    const cards = [
        { el: statCardFeature, cat: 'Feature' },
        { el: statCardAnnouncement, cat: 'Announcement' },
        { el: statCardIssue, cat: 'Issue' },
        { el: statCardDeprecation, cat: 'Deprecation' }
    ];
    
    cards.forEach(card => {
        if (state.category === card.cat) {
            card.el.classList.add('active-pill');
        } else {
            card.el.classList.remove('active-pill');
        }
    });
}

// Filter and Sort release notes state
function applyFilters() {
    showLoading(true);
    
    let result = [...releaseItems];
    const now = new Date();
    
    // 1. Search Query Filter
    if (state.search) {
        const query = state.search.toLowerCase();
        result = result.filter(item => 
            item.text.toLowerCase().includes(query) || 
            item.date.toLowerCase().includes(query) ||
            item.category.toLowerCase().includes(query)
        );
    }
    
    // 2. Category Filter
    if (state.category !== 'All') {
        result = result.filter(item => item.category === state.category);
    }
    
    // 3. Timeframe Filter
    if (state.timeframe !== 'all') {
        result = result.filter(item => {
            const itemDate = new Date(item.updated);
            if (isNaN(itemDate.getTime())) return true; // Keep if date parsing fails
            
            const diffTime = Math.abs(now - itemDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (state.timeframe === '7days') return diffDays <= 7;
            if (state.timeframe === '30days') return diffDays <= 30;
            if (state.timeframe === '90days') return diffDays <= 90;
            return true;
        });
    }
    
    // 4. Sort Order
    result.sort((a, b) => {
        const dateA = new Date(a.updated);
        const dateB = new Date(b.updated);
        
        // Handle invalid dates
        const valA = isNaN(dateA.getTime()) ? 0 : dateA.getTime();
        const valB = isNaN(dateB.getTime()) ? 0 : dateB.getTime();
        
        return state.sort === 'desc' ? valB - valA : valA - valB;
    });
    
    filteredItems = result;
    
    // Update active filter warning/info banner
    renderFilterIndicatorBar();
    
    // Render the cards
    renderCards(filteredItems);
}

// Render the sticky active filters indicator text
function renderFilterIndicatorBar() {
    const activeFilters = [];
    
    if (state.search) activeFilters.push(`search: "${state.search}"`);
    if (state.category !== 'All') activeFilters.push(`category: ${state.category}`);
    if (state.timeframe !== 'all') {
        const timeframeText = state.timeframe === '7days' ? 'Last 7 Days' : 
                              state.timeframe === '30days' ? 'Last 30 Days' : 'Last 90 Days';
        activeFilters.push(`timeframe: ${timeframeText}`);
    }
    
    if (activeFilters.length > 0) {
        activeFiltersBar.style.display = 'flex';
        activeFiltersText.textContent = `Filtered by: ${activeFilters.join(' | ')} (${filteredItems.length} matching)`;
    } else {
        activeFiltersBar.style.display = 'none';
    }
}

// Render Release note items to timeline grid
function renderCards(items) {
    notesContainer.innerHTML = '';
    showLoading(false);
    
    if (items.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }
    
    emptyState.style.display = 'none';
    
    const fragment = document.createDocumentFragment();
    
    items.forEach(item => {
        const card = document.createElement('article');
        card.className = 'note-card';
        card.dataset.category = item.category;
        card.dataset.id = item.id;
        
        // Highlight search keywords in the card summary
        const summaryHtml = highlightText(item.html, state.search);
        
        card.innerHTML = `
            <div class="note-header">
                <div class="note-meta-left">
                    <span class="note-badge">${item.category}</span>
                    <span class="note-date">${item.date}</span>
                </div>
                <div class="note-actions">
                    <button class="card-action-btn tweet-card-btn" title="Tweet this update" data-id="${item.id}">
                        <i data-lucide="twitter"></i>
                    </button>
                    <button class="card-action-btn copy-btn" title="Copy markdown snippet" data-id="${item.id}">
                        <i data-lucide="copy"></i>
                    </button>
                    <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="card-action-btn" title="View GCP documentation page" onclick="event.stopPropagation();">
                        <i data-lucide="external-link"></i>
                    </a>
                </div>
            </div>
            <div class="note-body">${summaryHtml}</div>
        `;
        
        // Open details modal on clicking the card
        card.addEventListener('click', (e) => {
            // Prevent modal if clicking action buttons
            if (e.target.closest('.card-action-btn')) return;
            openModal(item);
        });
        
        fragment.appendChild(card);
    });
    
    notesContainer.appendChild(fragment);
    
    // Bind copy icon buttons inside the list
    notesContainer.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const itemId = btn.dataset.id;
            const item = releaseItems.find(i => i.id === itemId);
            if (item) {
                const md = htmlToMarkdown(item.html, item.date, item.category, item.link);
                navigator.clipboard.writeText(md).then(() => {
                    showToast('Markdown copied to clipboard!', 'success');
                }).catch(() => {
                    showToast('Failed to copy text', 'error');
                });
            }
        });
    });
    
    // Bind tweet icon buttons inside the list
    notesContainer.querySelectorAll('.tweet-card-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const itemId = btn.dataset.id;
            const item = releaseItems.find(i => i.id === itemId);
            if (item) {
                tweetReleaseItem(item);
            }
        });
    });

    // Re-initialize Lucide Icons
    lucide.createIcons();
}

// Highlight keyword search matches
function highlightText(htmlContent, query) {
    if (!query) return htmlContent;
    
    // Build regex that matches outside of tags to avoid corrupting HTML tags
    try {
        const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(`(${escapedQuery})`, 'gi');
        
        // Simple DOM tree node search for text replacement to avoid breaking tags
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlContent;
        
        const replaceTextInNode = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                if (regex.test(node.nodeValue)) {
                    const span = document.createElement('span');
                    span.innerHTML = node.nodeValue.replace(regex, '<mark class="highlight">$1</mark>');
                    node.parentNode.replaceChild(span, node);
                }
            } else {
                Array.from(node.childNodes).forEach(replaceTextInNode);
            }
        };
        
        Array.from(tempDiv.childNodes).forEach(replaceTextInNode);
        return tempDiv.innerHTML;
    } catch (e) {
        console.error('Highlight error:', e);
        return htmlContent; // Fallback
    }
}

// Open Details Modal
function openModal(item) {
    activeModalItem = item;
    
    // Setup modal header badge classes
    modalBadge.className = `note-badge ${item.category}`;
    modalBadge.textContent = item.category;
    modalDate.textContent = item.date;
    
    // Inject parsed HTML content
    modalContent.innerHTML = item.html;
    
    // Set source link
    modalSourceLink.href = item.link;
    
    // Open modal
    detailModal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Stop page scroll
    
    lucide.createIcons();
}

// Close Details Modal
function closeModal() {
    detailModal.classList.remove('active');
    document.body.style.overflow = ''; // Resume scroll
    activeModalItem = null;
}

// Copy markdown of the active modal note
function copyModalMarkdown() {
    if (!activeModalItem) return;
    
    const md = htmlToMarkdown(activeModalItem.html, activeModalItem.date, activeModalItem.category, activeModalItem.link);
    navigator.clipboard.writeText(md).then(() => {
        showToast('Markdown copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Failed to copy markdown text', 'error');
    });
}

let activeTweetItem = null;

// Share update on Twitter/X - Open custom Composer Modal
function tweetReleaseItem(item) {
    if (!item) return;
    activeTweetItem = item;
    
    // Construct default text
    const prefix = `BigQuery ${item.category} (${item.date}): `;
    const hashtags = ` #GoogleCloud #BigQuery`;
    
    // Calculate space for summary (Twitter URL counts as 23)
    const availableLength = 280 - 23 - hashtags.length - prefix.length - 4;
    let text = item.text;
    text = text.replace(/\s+/g, ' ').trim();
    
    if (text.length > availableLength) {
        text = text.substring(0, availableLength - 3) + '...';
    }
    
    const defaultTweetText = `${prefix}${text}${hashtags}`;
    tweetTextarea.value = defaultTweetText;
    
    // Set preview details
    linkCardTitle.textContent = `BigQuery Release Note - ${item.date}`;
    
    // Update count & preview mockup text
    updateTweetPreview();
    
    // Show modal
    tweetModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    lucide.createIcons();
}

function closeTweetModal() {
    tweetModal.classList.remove('active');
    // Restore main body overflow only if detailModal is not active
    if (!detailModal.classList.contains('active')) {
        document.body.style.overflow = '';
    }
    activeTweetItem = null;
}

function updateTweetPreview() {
    const text = tweetTextarea.value;
    const charCount = text.length;
    
    // Display character count
    tweetCharCount.textContent = `${charCount} / 280`;
    
    // Style character count warning/error
    tweetCharCount.className = 'char-count';
    if (charCount > 280) {
        tweetCharCount.classList.add('error');
        tweetModalSend.disabled = true;
    } else if (charCount > 250) {
        tweetCharCount.classList.add('warning');
        tweetModalSend.disabled = false;
    } else {
        tweetCharCount.classList.add('success');
        tweetModalSend.disabled = false;
    }
    
    // Update visual preview text
    twitterPreviewText.textContent = text;
}

function sendTweet() {
    if (!activeTweetItem) return;
    const text = tweetTextarea.value;
    
    if (text.length > 280) {
        showToast('Tweet exceeds the 280-character limit!', 'error');
        return;
    }
    
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(activeTweetItem.link)}`;
    window.open(twitterUrl, '_blank', 'noopener,noreferrer');
    
    closeTweetModal();
    showToast('Opening Twitter to share...', 'success');
}

// Basic HTML-to-Markdown conversion for clean copied snippets
function htmlToMarkdown(html, date, category, link) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    // Clean code blocks
    tempDiv.querySelectorAll('pre code').forEach(el => {
        el.replaceWith(`\n\`\`\`\n${el.textContent.trim()}\n\`\`\`\n`);
    });
    
    // Format anchor links
    tempDiv.querySelectorAll('a').forEach(a => {
        const text = a.textContent.trim();
        const href = a.getAttribute('href');
        a.replaceWith(` [${text}](${href}) `);
    });
    
    // Format bold/strong elements
    tempDiv.querySelectorAll('strong, b').forEach(el => {
        el.replaceWith(`**${el.textContent.trim()}**`);
    });

    // Format single inline code fragments
    tempDiv.querySelectorAll('code').forEach(el => {
        el.replaceWith(`\`${el.textContent.trim()}\``);
    });

    // Format paragraphs
    tempDiv.querySelectorAll('p').forEach(el => {
        el.replaceWith(`\n${el.textContent.trim()}\n`);
    });
    
    // Format list items
    tempDiv.querySelectorAll('li').forEach(el => {
        el.replaceWith(`\n* ${el.textContent.trim()}`);
    });
    
    let textContent = tempDiv.textContent || tempDiv.innerText || '';
    
    // Format lines and excessive whitespace
    textContent = textContent.replace(/\n{3,}/g, '\n\n').trim();
    
    return `# BigQuery Release Note: ${category}\n**Date:** ${date}\n\n${textContent}\n\n*Source: [GCP Release Notes](${link})*`;
}

// Toast notification dispatch
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'check-circle';
    if (type === 'error') icon = 'alert-circle';
    if (type === 'info') icon = 'info';
    
    toast.innerHTML = `
        <i data-lucide="${icon}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    lucide.createIcons();
    
    // Animate removal after delay
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Export data to JSON file download
function exportToJSON() {
    if (filteredItems.length === 0) {
        showToast('No data to export', 'error');
        return;
    }
    
    const exportData = filteredItems.map(item => ({
        date: item.date,
        updated: item.updated,
        category: item.category,
        content: item.text,
        url: item.link
    }));
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `bigquery_release_notes_${state.category}_${state.timeframe}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    
    showToast(`Exported ${filteredItems.length} items to JSON`, 'success');
}

// Export data to CSV file download
function exportToCSV() {
    if (filteredItems.length === 0) {
        showToast('No data to export', 'error');
        return;
    }
    
    const headers = ['Date', 'Category', 'Updated_Timestamp', 'Source_URL', 'Content'];
    const rows = filteredItems.map(item => {
        // Escape double quotes in CSV fields
        const escapeCsv = (str) => `"${(str || '').replace(/"/g, '""')}"`;
        return [
            escapeCsv(item.date),
            escapeCsv(item.category),
            escapeCsv(item.updated),
            escapeCsv(item.link),
            escapeCsv(item.text)
        ];
    });
    
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", url);
    downloadAnchor.setAttribute("download", `bigquery_release_notes_${state.category}_${state.timeframe}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    
    showToast(`Exported ${filteredItems.length} items to CSV`, 'success');
}

// Initialize Theme from Preferences
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// Toggle Theme between Dark & Light
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    showToast(`Switched to ${newTheme} mode`, 'info');
}

// Show/Hide Scroll to Top Floating Button based on scroll position
function handleWindowScroll() {
    if (window.scrollY > 300) {
        scrollToTopBtn.classList.add('visible');
    } else {
        scrollToTopBtn.classList.remove('visible');
    }
}

// Perform smooth scroll back to top of document
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

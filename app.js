// Language Learning Story Generator - Main Application

class LanguageApp {
    constructor() {
        this.currentLanguage = 'spanish';
        this.currentStory = null;
        this.knownWords = this.loadKnownWords();
        this.vocabulary = this.loadVocabulary();
        this.stats = this.loadStats();

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadAPIKey();
        this.updateStats();
        this.renderVocabulary();
    }

    // ============= Local Storage Management =============

    loadKnownWords() {
        const data = localStorage.getItem('knownWords');
        return data ? JSON.parse(data) : {};
    }

    saveKnownWords() {
        localStorage.setItem('knownWords', JSON.stringify(this.knownWords));
    }

    loadVocabulary() {
        const data = localStorage.getItem('vocabulary');
        return data ? JSON.parse(data) : [];
    }

    saveVocabulary() {
        localStorage.setItem('vocabulary', JSON.stringify(this.vocabulary));
    }

    loadStats() {
        const data = localStorage.getItem('stats');
        return data ? JSON.parse(data) : { storiesGenerated: 0 };
    }

    saveStats() {
        localStorage.setItem('stats', JSON.stringify(this.stats));
    }

    loadAPIKey() {
        const key = localStorage.getItem('anthropicAPIKey');
        if (key) {
            document.getElementById('api-key-input').value = key;
        }
    }

    saveAPIKey(key) {
        if (key) {
            localStorage.setItem('anthropicAPIKey', key);
        }
    }

    // ============= Event Listeners =============

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Generate story button
        document.getElementById('generate-btn').addEventListener('click', () => this.generateStory());

        // Language selection
        document.getElementById('language-select').addEventListener('change', (e) => {
            this.currentLanguage = e.target.value;
        });

        // Topic input - allow Enter key
        document.getElementById('topic-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.generateStory();
        });

        // Reset known words button
        document.getElementById('reset-words-btn').addEventListener('click', () => this.resetKnownWords());

        // Regenerate story button
        document.getElementById('regenerate-btn').addEventListener('click', () => this.generateStory());

        // Vocabulary controls
        document.getElementById('clear-vocab-btn').addEventListener('click', () => this.clearVocabulary());
        document.getElementById('vocab-language-filter').addEventListener('change', () => this.renderVocabulary());

        // API key storage
        document.getElementById('api-key-input').addEventListener('change', (e) => {
            this.saveAPIKey(e.target.value);
        });

        // Modal close
        document.querySelector('.close-modal').addEventListener('click', () => {
            document.getElementById('vocab-modal').classList.remove('active');
        });

        // Close modal on outside click
        document.getElementById('vocab-modal').addEventListener('click', (e) => {
            if (e.target.id === 'vocab-modal') {
                e.target.classList.remove('active');
            }
        });
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}-tab`);
        });

        // Refresh content if needed
        if (tabName === 'vocabulary') {
            this.renderVocabulary();
        } else if (tabName === 'stats') {
            this.updateStats();
        }
    }

    // ============= Story Generation =============

    async generateStory() {
        const topic = document.getElementById('topic-input').value.trim();
        const language = document.getElementById('language-select').value;
        const apiKey = document.getElementById('api-key-input').value.trim();

        if (!topic) {
            alert('Please enter a story topic!');
            return;
        }

        if (!apiKey) {
            alert('Please enter your Anthropic API key. You can get one at https://console.anthropic.com/');
            return;
        }

        this.currentLanguage = language;

        // Show loading state
        document.getElementById('loading').classList.remove('hidden');
        document.getElementById('story-section').classList.add('hidden');

        try {
            const story = await this.callAnthropicAPI(apiKey, topic, language);
            this.currentStory = story;
            this.displayStory(story);

            // Update stats
            this.stats.storiesGenerated = (this.stats.storiesGenerated || 0) + 1;
            this.saveStats();

        } catch (error) {
            console.error('Error generating story:', error);
            alert('Failed to generate story. Please check your API key and try again.\n\nError: ' + error.message);
        } finally {
            document.getElementById('loading').classList.add('hidden');
        }
    }

    async callAnthropicAPI(apiKey, topic, language) {
        const languageNames = {
            spanish: 'Spanish',
            french: 'French',
            german: 'German',
            italian: 'Italian',
            portuguese: 'Portuguese',
            russian: 'Russian',
            japanese: 'Japanese',
            chinese: 'Chinese (Mandarin)',
            korean: 'Korean',
            arabic: 'Arabic'
        };

        const fullLanguageName = languageNames[language] || language;

        // Calculate known words for this language
        const knownWordsInLanguage = this.knownWords[language] || [];
        const knownWordCount = knownWordsInLanguage.length;

        // Create the prompt
        const prompt = `Generate a short story (about 200-300 words) in ${fullLanguageName} about: ${topic}

IMPORTANT REQUIREMENTS:
1. The story should be at an intermediate level - not too simple, not too complex
2. ${knownWordCount > 0 ? `The learner knows these ${knownWordCount} words: ${knownWordsInLanguage.slice(0, 100).join(', ')}${knownWordsInLanguage.length > 100 ? '...' : ''}. Try to use many of these words, but also include new vocabulary.` : 'This is the learner\'s first story, so use common, everyday vocabulary.'}
3. Aim for about 10-20% of the words to be new/challenging vocabulary that a learner wouldn't know
4. Use proper grammar and natural language
5. Make the story engaging and interesting
6. Include dialogue if appropriate

Return ONLY a JSON object with this exact structure (no markdown, no code blocks):
{
    "title": "Story title in ${fullLanguageName}",
    "content": "The full story text in ${fullLanguageName}",
    "targetLevel": "A brief description of the language level (e.g., 'Intermediate - A2/B1')"
}`;

        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-3-5-sonnet-20241022',
                max_tokens: 2000,
                messages: [{
                    role: 'user',
                    content: prompt
                }]
            })
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`API request failed: ${response.status} - ${errorData}`);
        }

        const data = await response.json();
        const storyText = data.content[0].text;

        // Parse the JSON response
        let storyData;
        try {
            // Try to extract JSON if it's wrapped in markdown code blocks
            const jsonMatch = storyText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                storyData = JSON.parse(jsonMatch[0]);
            } else {
                storyData = JSON.parse(storyText);
            }
        } catch (e) {
            console.error('Failed to parse story JSON:', storyText);
            throw new Error('Failed to parse story response. Please try again.');
        }

        return {
            title: storyData.title,
            content: storyData.content,
            targetLevel: storyData.targetLevel || 'Intermediate',
            language: language
        };
    }

    // ============= Story Display =============

    displayStory(story) {
        document.getElementById('story-title').textContent = story.title;

        // Split story into sentences and words
        const sentences = this.splitIntoSentences(story.content);
        const storyContainer = document.getElementById('story-content');
        storyContainer.innerHTML = '';

        sentences.forEach((sentence, sentenceIndex) => {
            const sentenceDiv = document.createElement('div');
            sentenceDiv.className = 'sentence';
            sentenceDiv.dataset.sentenceIndex = sentenceIndex;
            sentenceDiv.dataset.sentenceText = sentence;

            const words = this.splitIntoWords(sentence);

            words.forEach((item, wordIndex) => {
                if (item.isWord) {
                    const wordSpan = this.createWordElement(item.text, sentenceIndex, wordIndex, sentence);
                    sentenceDiv.appendChild(wordSpan);
                } else {
                    // Punctuation or space
                    const textNode = document.createTextNode(item.text);
                    sentenceDiv.appendChild(textNode);
                }
            });

            storyContainer.appendChild(sentenceDiv);
        });

        this.updateWordStats();
        document.getElementById('story-section').classList.remove('hidden');
    }

    createWordElement(word, sentenceIndex, wordIndex, fullSentence) {
        const span = document.createElement('span');
        span.className = 'word unknown';
        span.textContent = word;
        span.dataset.word = word.toLowerCase();
        span.dataset.sentenceIndex = sentenceIndex;
        span.dataset.wordIndex = wordIndex;
        span.dataset.sentence = fullSentence;

        // Check if word is already known
        const knownWordsInLanguage = this.knownWords[this.currentLanguage] || [];
        if (knownWordsInLanguage.includes(word.toLowerCase())) {
            span.classList.remove('unknown');
            span.classList.add('known');
        }

        // Check if word is in vocabulary
        const isInVocab = this.vocabulary.some(v =>
            v.word.toLowerCase() === word.toLowerCase() &&
            v.language === this.currentLanguage
        );
        if (isInVocab) {
            span.classList.add('vocab');
        }

        // Left click - mark as known
        span.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleWordKnown(span);
        });

        // Right click - add to vocabulary
        span.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.addToVocabulary(span);
        });

        return span;
    }

    splitIntoSentences(text) {
        // Simple sentence splitting - can be improved
        return text.match(/[^.!?]+[.!?]+/g) || [text];
    }

    splitIntoWords(sentence) {
        // Split into words and non-words (punctuation, spaces)
        const regex = /(\p{L}+|[^\p{L}\s]+|\s+)/gu;
        const matches = sentence.match(regex) || [];

        return matches.map(match => ({
            text: match,
            isWord: /\p{L}/u.test(match)
        }));
    }

    // ============= Word Management =============

    toggleWordKnown(wordElement) {
        const word = wordElement.dataset.word;
        const isKnown = wordElement.classList.contains('known');

        if (!this.knownWords[this.currentLanguage]) {
            this.knownWords[this.currentLanguage] = [];
        }

        if (isKnown) {
            // Remove from known words
            this.knownWords[this.currentLanguage] = this.knownWords[this.currentLanguage]
                .filter(w => w !== word);
            wordElement.classList.remove('known');
            wordElement.classList.add('unknown');
        } else {
            // Add to known words
            if (!this.knownWords[this.currentLanguage].includes(word)) {
                this.knownWords[this.currentLanguage].push(word);
            }
            wordElement.classList.remove('unknown');
            wordElement.classList.add('known');
        }

        this.saveKnownWords();
        this.updateWordStats();
    }

    addToVocabulary(wordElement) {
        const word = wordElement.textContent;
        const sentence = wordElement.dataset.sentence;

        // Check if already in vocabulary
        const exists = this.vocabulary.some(v =>
            v.word.toLowerCase() === word.toLowerCase() &&
            v.language === this.currentLanguage
        );

        if (exists) {
            alert(`"${word}" is already in your vocabulary!`);
            return;
        }

        // Add to vocabulary
        this.vocabulary.push({
            word: word,
            sentence: sentence,
            language: this.currentLanguage,
            dateAdded: new Date().toISOString()
        });

        this.saveVocabulary();

        // Update visual
        wordElement.classList.add('vocab');

        // Also mark as known
        if (!wordElement.classList.contains('known')) {
            this.toggleWordKnown(wordElement);
        }

        // Show confirmation
        this.showNotification(`Added "${word}" to vocabulary!`);
    }

    resetKnownWords() {
        if (!confirm('This will reset all known words for the current story. Continue?')) {
            return;
        }

        // Remove known status from all word elements
        document.querySelectorAll('.word.known').forEach(word => {
            word.classList.remove('known');
            word.classList.add('unknown');
        });

        this.updateWordStats();
    }

    clearVocabulary() {
        if (!confirm('This will delete ALL your saved vocabulary. Are you sure?')) {
            return;
        }

        this.vocabulary = [];
        this.saveVocabulary();
        this.renderVocabulary();
        this.updateStats();
    }

    // ============= Statistics =============

    updateWordStats() {
        const allWords = document.querySelectorAll('.word');
        const knownWords = document.querySelectorAll('.word.known');
        const unknownWords = document.querySelectorAll('.word.unknown');

        const total = allWords.length;
        const known = knownWords.length;
        const unknown = unknownWords.length;
        const mastery = total > 0 ? Math.round((known / total) * 100) : 0;

        document.getElementById('total-words').textContent = total;
        document.getElementById('known-words').textContent = known;
        document.getElementById('unknown-words').textContent = unknown;
        document.getElementById('mastery-percent').textContent = mastery + '%';
    }

    updateStats() {
        // Total vocabulary count
        document.getElementById('total-vocab-count').textContent = this.vocabulary.length;

        // Total known words across all languages
        const totalKnown = Object.values(this.knownWords).reduce((sum, words) => sum + words.length, 0);
        document.getElementById('total-known-count').textContent = totalKnown;

        // Stories generated
        document.getElementById('stories-generated').textContent = this.stats.storiesGenerated || 0;

        // Language breakdown
        this.renderLanguageStats();
    }

    renderLanguageStats() {
        const languageStatsContainer = document.getElementById('language-stats');
        const languageCounts = {};

        // Count vocabulary by language
        this.vocabulary.forEach(item => {
            languageCounts[item.language] = (languageCounts[item.language] || 0) + 1;
        });

        // Add known words count
        Object.keys(this.knownWords).forEach(lang => {
            if (!languageCounts[lang]) languageCounts[lang] = 0;
        });

        if (Object.keys(languageCounts).length === 0) {
            languageStatsContainer.innerHTML = '<p class="no-content">No language data yet. Start learning!</p>';
            return;
        }

        languageStatsContainer.innerHTML = '';
        Object.entries(languageCounts).sort((a, b) => b[1] - a[1]).forEach(([lang, count]) => {
            const knownCount = (this.knownWords[lang] || []).length;
            const item = document.createElement('div');
            item.className = 'language-stat-item';
            item.innerHTML = `
                <span class="language-name">${lang}</span>
                <div>
                    <span class="language-count">${count} vocab</span>
                    <span class="language-count" style="background-color: var(--secondary-color); margin-left: 5px;">${knownCount} known</span>
                </div>
            `;
            languageStatsContainer.appendChild(item);
        });
    }

    // ============= Vocabulary Display =============

    renderVocabulary() {
        const vocabList = document.getElementById('vocab-list');
        const noVocab = document.getElementById('no-vocab');
        const filter = document.getElementById('vocab-language-filter').value;

        // Update filter options
        this.updateVocabularyFilter();

        // Filter vocabulary
        let filteredVocab = this.vocabulary;
        if (filter !== 'all') {
            filteredVocab = this.vocabulary.filter(v => v.language === filter);
        }

        if (filteredVocab.length === 0) {
            vocabList.style.display = 'none';
            noVocab.style.display = 'block';
            return;
        }

        vocabList.style.display = 'grid';
        noVocab.style.display = 'none';
        vocabList.innerHTML = '';

        // Sort by date added (newest first)
        filteredVocab.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));

        filteredVocab.forEach((item, index) => {
            const vocabItem = document.createElement('div');
            vocabItem.className = 'vocab-item';
            vocabItem.innerHTML = `
                <div class="vocab-word">
                    ${item.word}
                    <span class="vocab-language">${item.language}</span>
                </div>
                <div class="vocab-sentence">"${item.sentence}"</div>
                <div class="vocab-context">
                    Added: ${new Date(item.dateAdded).toLocaleDateString()}
                </div>
                <div class="vocab-actions">
                    <button class="delete-btn" data-index="${this.vocabulary.indexOf(item)}">Remove</button>
                </div>
            `;

            vocabItem.querySelector('.delete-btn').addEventListener('click', (e) => {
                const idx = parseInt(e.target.dataset.index);
                this.removeVocabulary(idx);
            });

            vocabList.appendChild(vocabItem);
        });
    }

    updateVocabularyFilter() {
        const filter = document.getElementById('vocab-language-filter');
        const currentValue = filter.value;

        // Get unique languages
        const languages = [...new Set(this.vocabulary.map(v => v.language))];

        // Rebuild options
        filter.innerHTML = '<option value="all">All Languages</option>';
        languages.sort().forEach(lang => {
            const option = document.createElement('option');
            option.value = lang;
            option.textContent = lang.charAt(0).toUpperCase() + lang.slice(1);
            filter.appendChild(option);
        });

        // Restore previous selection if possible
        if (languages.includes(currentValue)) {
            filter.value = currentValue;
        }
    }

    removeVocabulary(index) {
        if (!confirm('Remove this word from your vocabulary?')) {
            return;
        }

        this.vocabulary.splice(index, 1);
        this.saveVocabulary();
        this.renderVocabulary();
        this.updateStats();
    }

    // ============= UI Helpers =============

    showNotification(message) {
        // Simple notification - could be enhanced with a toast component
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background-color: var(--secondary-color);
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new LanguageApp();
});

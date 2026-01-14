# Language Learning Story Generator

An interactive web application for language learners that generates personalized stories in your target language, helping you learn through context and practice.

## Features

- **AI-Powered Story Generation**: Generate custom stories based on any topic you choose
- **10 Languages Supported**: Spanish, French, German, Italian, Portuguese, Russian, Japanese, Chinese, Korean, and Arabic
- **Intelligent Difficulty Adjustment**: Stories are generated at a level where 10-20% of words are unknown, optimizing your learning
- **Interactive Word Tracking**: Click words to mark them as known or unknown
- **Vocabulary Builder**: Right-click words to save them with their full sentence context
- **Progress Statistics**: Track your learning progress across languages
- **Local Storage**: All your data is stored in your browser - completely private

## How It Works

### Word States
- **Unknown** (red background): Words you haven't marked as known yet
- **Known** (green background): Words you've marked as known by left-clicking
- **Vocabulary** (orange background): Words you've saved for review by right-clicking

### Usage Instructions

1. **Get an API Key**
   - Visit [Anthropic Console](https://console.anthropic.com/)
   - Create an account and generate an API key
   - The API key is stored only in your browser's local storage

2. **Generate a Story**
   - Select your target language
   - Enter a topic (e.g., "a day at the beach", "cooking dinner", "meeting a friend")
   - Enter your API key
   - Click "Generate Story"

3. **Learn from the Story**
   - **Left-click** any word to mark it as known (changes from red to green)
   - **Right-click** any word to add it to your vocabulary list (adds orange highlight)
   - The story adapts to your known words - words you mark as known will influence future stories

4. **Review Vocabulary**
   - Switch to the "My Vocabulary" tab
   - See all words you've saved with their full sentence context
   - Filter by language
   - Remove words you've mastered

5. **Track Progress**
   - View statistics in the "Statistics" tab
   - See word counts per language
   - Monitor your learning journey

## Technical Details

- **Framework**: Vanilla JavaScript (no dependencies)
- **AI Model**: Claude 3.5 Sonnet via Anthropic API
- **Storage**: Browser localStorage
- **Responsive**: Works on desktop and mobile devices

## Privacy

- All data is stored locally in your browser
- API key is stored in localStorage only
- No server-side storage or tracking
- No data leaves your device except API calls to Anthropic

## Getting Started

Simply open `index.html` in a web browser. No installation or build process required!

For development:
1. Clone this repository
2. Open `index.html` in your browser
3. Start learning!

## File Structure

```
├── index.html    # Main HTML structure
├── styles.css    # All styling
├── app.js        # Application logic
└── README.md     # This file
```

## Browser Compatibility

Works in all modern browsers that support:
- ES6+ JavaScript
- localStorage
- CSS Grid and Flexbox

## Future Enhancements

Potential features for future development:
- Audio pronunciation
- Translation on hover
- Spaced repetition system
- Export/import vocabulary
- Multiple difficulty levels
- Grammar explanations
- More languages

## License

MIT License - feel free to use and modify!

## Support

For issues or questions, please open an issue in the repository.

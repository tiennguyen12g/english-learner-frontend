Core features (from your list)
1. Add/Edit vocabulary form
Word/phrase input
Phonetic (IPA)
English meaning + word type (verb, noun, adj, etc.)
Multiple examples (with toggle for learner's language meaning)
Tags (theme: house, work, tech; action tags)
Image upload
Synonyms
Learner's language meaning (toggle show/hide)
Difficulty level (slider/bar: 1-5 or 1-10)
Notes
2. Vocabulary list page
Flash card view (word, phonetic, meaning)
Pagination (30 per page)
Sort by date (newest first)
Search bar
Pin functionality with pinned section at top
Additional features to consider
High priority
Spaced repetition system (SRS)
Schedule reviews based on difficulty
Mark words as "learned", "reviewing", "mastered"
Auto-schedule next review date
Practice/Quiz mode
Flash card flip (show/hide meaning)
Multiple choice quizzes
Typing practice
Filter by difficulty/tags
Statistics dashboard
Total words learned
Words by difficulty
Words by tag/category
Learning streak
Review schedule
Audio pronunciation
Text-to-speech for word and examples
IPA pronunciation guide
Medium priority
Word detail view
Full information on click
Edit from detail view
Related words (same tags)
Advanced filtering
Filter by tags, difficulty, word type
Filter by review status
Date range filter
Bulk operations
Select multiple words
Bulk tag, bulk delete, bulk difficulty change
Export/Import
Export to CSV/JSON
Import from CSV
Backup/restore
Nice to have
Word frequency indicator
Show how common the word is (CEFR level: A1-C2)
Word forms
Past tense, plural, comparative, etc.
Related words
Show words with similar tags or meanings
Learning progress
Track mastery over time
Visual progress charts
Technical considerations
Backend schema structure
{  _id: ObjectId,  userId: ObjectId, // User-specific  word: string,  phonetic: string,  meaning: string,  wordType: string[], // ['noun', 'verb']  examples: [{    sentence: string,    translation: string, // Learner's language    showTranslation: boolean  }],  tags: {    themes: string[], // ['house', 'work']    actions: string[] // ['cooking', 'reading']  },  imageUrl: string,  synonyms: string[],  translation: string, // Learner's language meaning  showTranslation: boolean,  difficulty: number, // 1-5 or 1-10  notes: string,  isPinned: boolean,  reviewStatus: 'new' | 'learning' | 'reviewing' | 'mastered',  nextReviewDate: Date,  createdAt: Date,  updatedAt: Date}
Frontend components needed
VocabularyList.tsx - Main list page with flash cards
VocabularyForm.tsx - Add/Edit form
VocabularyCard.tsx - Individual flash card component
VocabularyDetail.tsx - Full detail view (optional)
PinnedWords.tsx - Pinned words section
VocabularySearch.tsx - Search and filter bar
PracticeMode.tsx - Quiz/practice mode (future)
Recommended implementation order
Phase 1 (MVP)
Backend: Vocabulary schema + CRUD
Frontend: Add form + List page with basic flash cards
Search functionality
Pin functionality
Phase 2
Practice/Quiz mode
Statistics
Advanced filtering
Phase 3
Spaced repetition
Export/Import
Audio pronunciation
Questions before implementation
Learner's language: single language per user, or multiple?
Difficulty scale: 1-5 or 1-10?
Word types: predefined list or free text?
Tags: predefined list or free text?
Images: required or optional?
Examples: minimum/maximum count?
Should I proceed with Phase 1 (MVP), or include any Phase 2 features?
// API Configuration
const API_URL = 'https://official-joke-api.appspot.com/random_joke';

// DOM Elements
const getJokeBtn = document.getElementById('getJokeBtn');
const shareBtn = document.getElementById('shareBtn');
const copyBtn = document.getElementById('copyBtn');
const jokeContent = document.getElementById('jokeContent');
const loading = document.getElementById('loading');
const jokeTypeElement = document.getElementById('jokeType');
const feedback = document.getElementById('feedback');

// Store current joke
let currentJoke = {
    setup: '',
    punchline: '',
    type: ''
};

// Event Listeners
getJokeBtn.addEventListener('click', fetchJoke);
shareBtn.addEventListener('click', shareJoke);
copyBtn.addEventListener('click', copyJoke);

// Fetch joke from API
async function fetchJoke() {
    // Show loading state
    loading.classList.add('active');
    getJokeBtn.disabled = true;
    shareBtn.disabled = true;
    copyBtn.disabled = true;
    jokeContent.style.opacity = '0.5';
    clearFeedback();

    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const joke = await response.json();
        
        // Store the joke
        currentJoke = {
            setup: joke.setup,
            punchline: joke.punchline,
            type: joke.type
        };
        
        // Display the joke with animation
        displayJoke();
        
    } catch (error) {
        console.error('Error fetching joke:', error);
        showError('Oops! Could not fetch a joke. Please try again.');
        jokeContent.textContent = 'Error loading joke. Please try again!';
    } finally {
        // Hide loading state
        loading.classList.remove('active');
        getJokeBtn.disabled = false;
        shareBtn.disabled = false;
        copyBtn.disabled = false;
        jokeContent.style.opacity = '1';
    }
}

// Display joke with typing effect
function displayJoke() {
    const fullJoke = `${currentJoke.setup}\n\n${currentJoke.punchline}`;
    
    // Clear previous content
    jokeContent.textContent = '';
    
    // Type out the joke
    let index = 0;
    const typeJoke = () => {
        if (index < fullJoke.length) {
            if (fullJoke[index] === '\n') {
                jokeContent.innerHTML += '<br>';
            } else {
                jokeContent.textContent += fullJoke[index];
            }
            index++;
            setTimeout(typeJoke, 20);
        }
    };
    
    typeJoke();
    
    // Update joke type
    jokeTypeElement.textContent = `Type: ${currentJoke.type.toUpperCase()}`;
}

// Share joke
function shareJoke() {
    const fullJoke = `${currentJoke.setup}\n${currentJoke.punchline}`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Check out this joke!',
            text: fullJoke
        }).then(() => {
            showSuccess('Joke shared successfully!');
        }).catch((error) => {
            console.error('Error sharing:', error);
        });
    } else {
        // Fallback for browsers that don't support Web Share API
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(fullJoke)}`;
        window.open(twitterUrl, '_blank');
        showSuccess('Opening Twitter to share your joke!');
    }
}

// Copy joke to clipboard
function copyJoke() {
    const fullJoke = `${currentJoke.setup}\n\n${currentJoke.punchline}`;
    
    navigator.clipboard.writeText(fullJoke).then(() => {
        showSuccess('Joke copied to clipboard!');
    }).catch((error) => {
        console.error('Error copying:', error);
        showError('Failed to copy joke');
    });
}

// Show success feedback
function showSuccess(message) {
    feedback.className = 'feedback success';
    feedback.textContent = '✓ ' + message;
    setTimeout(clearFeedback, 3000);
}

// Show error feedback
function showError(message) {
    feedback.className = 'feedback error';
    feedback.textContent = '✗ ' + message;
    setTimeout(clearFeedback, 3000);
}

// Clear feedback message
function clearFeedback() {
    feedback.className = 'feedback';
    feedback.textContent = '';
}

// Load a joke on page load
window.addEventListener('load', () => {
    setTimeout(fetchJoke, 500);
});

// Keyboard shortcut - Space to get new joke
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !getJokeBtn.disabled) {
        e.preventDefault();
        fetchJoke();
    }
});

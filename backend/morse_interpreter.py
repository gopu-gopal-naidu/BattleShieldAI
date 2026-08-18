MORSE_CODE_MAP = {
    '.-':'A', '-...':'B', '-.-.':'C', '-..':'D', '.':'E', '..-.':'F',
    '--.':'G', '....':'H', '..':'I', '.---':'J', '-.-':'K', '.-..':'L',
    '--':'M', '-.':'N', '---':'O', '.--.':'P', '--.-':'Q', '.-.':'R',
    '...':'S', '-':'T', '..-':'U', '...-':'V', '.--':'W', '-..-':'X',
    '-.--':'Y', '--..':'Z', '...---...':'SOS'
}

DOT_THRESHOLD = 0.3   # seconds: below this = dot
LETTER_GAP = 1.0      # seconds pause: marks end of a letter
WORD_GAP = 2.5        # seconds pause: marks end of a word

def clicks_to_morse(click_durations):
    """
    click_durations: list of tuples (duration_in_seconds, gap_after_click)
    Converts click/gap timing into a Morse string (e.g. '... --- ...')
    """
    morse = ""
    for duration, gap_after in click_durations:
        symbol = '.' if duration < DOT_THRESHOLD else '-'
        morse += symbol
        if gap_after >= WORD_GAP:
            morse += "   "   # word boundary (3 spaces)
        elif gap_after >= LETTER_GAP:
            morse += " "     # letter boundary (1 space)
    return morse.strip()

def morse_to_text(morse_string):
    """Decodes a Morse string into readable tactical text."""
    words = morse_string.strip().split("   ")
    decoded_words = []
    for word in words:
        letters = word.split(" ")
        decoded = ''.join(MORSE_CODE_MAP.get(l, '') for l in letters if l)
        decoded_words.append(decoded)
    return ' '.join(decoded_words)

# Example usage — simulated tap pattern for "SOS":
# short, short, short (S) | pause | long, long, long (O) | pause | short, short, short (S)
sample_clicks = [
    (0.15, 0.2), (0.15, 0.2), (0.15, 1.2),   # S (... ) + letter gap
    (0.5, 0.2), (0.5, 0.2), (0.5, 1.2),      # O (---) + letter gap
    (0.15, 0.2), (0.15, 0.2), (0.15, 0.0),   # S (...)
]

if __name__ == "__main__":
    morse = clicks_to_morse(sample_clicks)
    print("Morse:", morse)
    print("Decoded:", morse_to_text(morse))
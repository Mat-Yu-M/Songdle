# TODO: Implement Loldle-Style Song Guessing Game

## Tasks
- [x] Add state for guess history (array of guess objects with song details and match results)
- [x] Modify handleConfirm to:
  - Find the guessed song in catalog
  - Compare title, artist, anime, release_year with currentSong
  - Determine match results (green/red)
  - Add to guess history
  - Check if all fields match (win condition)
- [x] Update UI to display guess history with colored borders (green for match, red for no match)
- [x] Handle win condition: show message and load new song after delay
- [x] Update input placeholder and validation to guess song titles from catalog
- [x] Test the implementation

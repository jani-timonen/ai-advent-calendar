# Santa Game architecture

Open [index.html](index.html) in a browser to play. The sleigh starts in the center of a 640 × 360 canvas. Hold the arrow keys to steer and press Space to drop a present. The star field and rooftops scroll left continuously, with the rooftops moving faster to create a sense of depth.

The page loads [game.js](game.js), which handles input, movement, and drawing. Window event handlers track held arrow keys in `pressedKeys`. The animation loop reads that set each frame, moves the sleigh based on elapsed time, and clamps its position so the whole sleigh stays inside the canvas.

Each Space press adds a present directly below the center of the sleigh at the position it occupied when the key was pressed. Space prevents page scrolling, and repeated keydown events from holding it do not add presents. Several presents can fall at once. The animation loop moves each present straight down at 200 canvas pixels per second, passes it through the rooftops, and removes it when its top reaches the bottom of the game world.

The loop also advances the background and draws the sky, rooftops, presents, and sleigh in that order. Each falling present is drawn with a short vertical line trailing above it.

## From keyboard input to drawing

```mermaid
sequenceDiagram
    actor Player
    participant Browser
    participant Input as Window event handlers
    participant Keys as pressedKeys
    participant Presents as presents
    participant Frame as Animation loop
    participant Draw as Drawing functions
    participant Canvas as Canvas 2D context

    Frame->>Browser: requestAnimationFrame(frame)
    loop Each animation frame
        loop For each input event before this frame
            alt Player presses an arrow key
                Player->>Browser: Press arrow key
                Browser->>Input: keydown
                Input->>Keys: Add arrow key
            else Player releases an arrow key
                Player->>Browser: Release arrow key
                Browser->>Input: keyup
                Input->>Keys: Remove arrow key
            else Player presses Space
                Player->>Browser: Press Space
                Browser->>Input: keydown
                Input->>Presents: Add present below current sleigh position
            else Window loses focus
                Browser->>Input: blur
                Input->>Keys: Clear all held keys
            end
        end
        Browser->>Frame: frame(timestamp)
        Frame->>Keys: Check which arrow keys are held
        Keys-->>Frame: Held directions
        Frame->>Frame: Compute elapsed time and movement on each axis
        Frame->>Frame: Update x and y within canvas bounds
        Frame->>Presents: Advance downward and remove offscreen presents
        Frame->>Frame: Advance sky and rooftop offsets
        Frame->>Draw: drawSky() and drawRooftops()
        Draw->>Canvas: Paint the background layers
        Frame->>Draw: drawPresent() for each falling present
        Draw->>Canvas: Paint presents in front of the rooftops
        Frame->>Draw: drawSleigh(x, y)
        Draw->>Canvas: Paint the sleigh at its updated position
        Frame->>Browser: requestAnimationFrame(frame)
    end
```

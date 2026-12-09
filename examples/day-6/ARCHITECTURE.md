# Santa Game architecture

Open [index.html](index.html) in a browser to play. The sleigh starts in the center of a 640 × 360 canvas. Hold the arrow keys to steer it around the screen. The star field and rooftops scroll left continuously, with the rooftops moving faster to create a sense of depth.

The page loads [game.js](game.js), which handles input, movement, and drawing. Window event handlers track held arrow keys in `pressedKeys`. The animation loop reads that set each frame, moves the sleigh based on elapsed time, and clamps its position so the whole sleigh stays inside the canvas. The loop also advances the background and draws the sky, rooftops, and sleigh in that order.

## From arrow keys to sleigh movement

```mermaid
sequenceDiagram
    actor Player
    participant Browser
    participant Input as Window event handlers
    participant Keys as pressedKeys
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
        Frame->>Frame: Advance sky and rooftop offsets
        Frame->>Draw: drawSky() and drawRooftops()
        Draw->>Canvas: Paint the background layers
        Frame->>Draw: drawSleigh(x, y)
        Draw->>Canvas: Paint the sleigh at its updated position
        Frame->>Browser: requestAnimationFrame(frame)
    end
```

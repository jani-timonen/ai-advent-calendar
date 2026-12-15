# Santa Game architecture

Open [index.html](index.html) in a browser to play. The sleigh starts in the center of a 640 × 360 canvas. Hold the arrow keys to steer, press Space to drop a present, and press P to pause or resume. Press R or choose **Restart** to start over. While the game is running, the star field and rooftops scroll left, with the rooftops moving faster to create a sense of depth.

The page loads [game.js](game.js), which handles input, movement, and drawing. Window event handlers track held arrow keys in `pressedKeys`. The animation loop reads that set each frame, moves the sleigh based on elapsed time, and clamps its position so the whole sleigh stays inside the canvas.

The game also pauses when the document becomes hidden (`visibilitychange`) or the window loses focus (`blur`). It resumes when the document is visible and the window has focus, unless P was used to pause it. Pausing clears held movement keys and resets the frame clock. While paused, the animation loop leaves the last frame on the canvas, and the movement and drop controls are inactive. Time spent paused does not count toward movement or the lifetime of a `+1` label.

Startup and restart use the same reset function. It centers the sleigh, returns the star field and rooftops to their starting positions, zeros the score, and clears falling presents, `+1` labels, held movement keys, and the frame clock. Restart clears manual pause and focuses the canvas. The existing animation loop draws the reset game on its first frame with the tab visible and the window focused.

Before resetting the score, Restart considers the completed game's score for the **High scores** list below the canvas. The list shows up to five positive scores in descending order, allowing ties. The game saves the list to browser `localStorage` under `santa-game.high-scores` and loads it at startup. If storage is unavailable, the list still works until the page is reloaded or closed.

Each Space press during play adds a present directly below the center of the sleigh at the position it occupied when the key was pressed. Space prevents page scrolling, and repeated keydown events from holding it do not add presents. If the **Restart** button has focus, Space activates the button. Several presents can fall at once. The animation loop moves each present straight down at 200 canvas pixels per second and checks for contact with the exposed part of each scrolling chimney. When a present hits a chimney, it disappears, adds one point to the score, and displays a `+1` above that chimney. The `+1` scrolls left with the chimney for 0.75 seconds. A missed present passes through the rooftops and is removed when its top reaches the bottom of the game world without scoring.

The chimney positions used for collision detection also determine where the chimneys and their `+1` labels are drawn. Each chimney is 20 canvas pixels wide and uses its house's shaded wall color. The loop draws the sky, rooftops, presents, and sleigh in that order, then draws the `+1` labels and the score in the top-right corner of the game world. The score starts at zero. Each falling present is drawn with a short vertical line trailing above it.

## From input to drawing

```mermaid
sequenceDiagram
    actor Player
    participant Browser
    participant Input as Input event handlers
    participant Keys as pressedKeys
    participant Presents as presents
    participant Storage as Browser local storage
    participant Frame as Animation loop
    participant Draw as Drawing functions
    participant Canvas as Canvas 2D context

    Frame->>Browser: requestAnimationFrame(frame)
    loop Each animation frame
        loop For each input event before this frame
            alt Player presses an arrow key while running
                Player->>Browser: Press arrow key
                Browser->>Input: keydown
                Input->>Keys: Add arrow key
            else Player releases an arrow key
                Player->>Browser: Release arrow key
                Browser->>Input: keyup
                Input->>Keys: Remove arrow key
            else Player presses Space while running
                Player->>Browser: Press Space
                Browser->>Input: keydown
                Input->>Presents: Add present below current sleigh position
            else Player presses P
                Player->>Browser: Press P
                Browser->>Input: keydown
                Input->>Input: Toggle manual pause (ignore repeats)
                Input->>Keys: Clear held keys
                Input->>Frame: Reset frame clock
            else Player presses R or activates Restart
                Player->>Browser: Press R or activate Restart
                Browser->>Input: keydown or click
                opt Completed game scored at least one point
                    Input->>Storage: Save the five highest scores
                    Input->>Browser: Update the High scores list
                end
                Input->>Input: Reset the game world, score, and manual pause
                Input->>Presents: Clear falling presents
                Input->>Keys: Clear held keys
                Input->>Frame: Reset frame clock
            else Document becomes hidden or window loses focus
                Browser->>Input: visibilitychange or blur
                Input->>Keys: Clear held keys
                Input->>Frame: Reset frame clock
            else Document becomes visible or window gains focus
                Browser->>Input: visibilitychange or focus
            end
        end
        Browser->>Frame: frame(timestamp)
        Frame->>Browser: requestAnimationFrame(frame)
        opt Visible, focused, and not manually paused
            Frame->>Keys: Check which arrow keys are held
            Keys-->>Frame: Held directions
            Frame->>Frame: Compute elapsed time and movement on each axis
            Frame->>Frame: Update x and y within canvas bounds
            Frame->>Frame: Advance sky and rooftops; move and expire +1 labels
            Frame->>Presents: Check for hits against scrolling chimneys and advance missed presents
            Frame->>Frame: Remove delivered and offscreen presents; add one point and a +1 label per delivery
            Frame->>Draw: drawSky() and drawRooftops(roofPositions)
            Draw->>Canvas: Paint the background layers
            Frame->>Draw: drawPresent() for each falling present
            Draw->>Canvas: Paint presents in front of the rooftops
            Frame->>Draw: drawSleigh(x, y)
            Draw->>Canvas: Paint the sleigh at its updated position
            Frame->>Draw: drawScoring()
            Draw->>Canvas: Paint +1 labels above chimneys and the score in the top-right corner
        end
    end
```

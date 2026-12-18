# AI Advent Calendar for Software Developers

Build a Christmas browser game in which Santa flies a sleigh over rooftops and drops presents into chimneys. Each working day brings one 15–30 minute task that practises a different AI-assisted development skill.

Feel free to use AI tool of your choice! Claude Code, Codex or Github Copilot are good ones. But you can
manage with ChatGPT as well. ChatGPT just requires some manual copy pasting.

Examples use HTML, CSS, JavaScript, and Canvas, but any framework or game engine is welcome. Start with an empty project on Day 1 and build on your own game each day.

If you haven't started from day 1 but want to jump in in the middle of the run, you can always take example of previous day and use that as starting point!

Examples of previous days can be found from `examples/` directory.

## Tasks

### Day 1 — First flight

| | |
|---|---|
| **Task** | Use AI to start a minimal browser game. Draw a placeholder sleigh and make it move up and down with the arrow keys. |
| **Done when** | The game opens in your browser, you can see the sleigh, and both keys move it in the expected direction. |
| **AI skill** | Bootstrap a project with a focused prompt. |
| **Example prompt** | I want to create simple game using HTML + JS + CSS + Canvas. Bootstrap this project to contain simple html page with red square that can move up and down in game window. |
| **Optional bonus** | Make the placeholder look more like a sleigh using simple shapes. |

### Day 2 — Test the flight controls

| | |
|---|---|
| **Task** | Use AI to set up a small automated test harness. Test what happens to the sleigh’s vertical position when the player presses up or down. If needed, separate the movement rule from keyboard input and drawing so you can test it directly. For plain JavaScript, a `tests.html` page that shows pass/fail results is enough.<br> Feel free to use testing tools of framework of your choice if not creating Canvas based game. |
| **Done when** | You can run your tests and see passing checks for both directions without playing the game. |
| **AI skill** | Ask AI to write tests for existing behaviour, then check that the assertions describe what should happen rather than copying what the code does. |
| **Example prompt** | Create test suite for this game. Test should contain checking that seligh moves up and down with keys. Test should test that sleigh stays inside game window. Create tests in test.html |
| **Starting point** | Your game from previous day or example from `examples/day-1`|
| **Optional bonus** | Add a test that tests sleigh's horizontal movement. After seeing failed test, tell the agent to implement horizontal movement |

### Day 3 — Give your agent instructions

| | |
|---|---|
| **Task** | Read the existing [AGENTS.md](AGENTS.md), then copy it into your game project. Adapt it if needed, for example by updating the stack or adding how you run your tests. <br>Check [this guide](AGENTSMD_FOR_CHATGPT.md) for ChatGPT instructions on using `AGENTS.md`. <br>Use this new TDD-worflow to add scrolling night sky with stars to the game|
| **Done when** | Your project has an `AGENTS.md`, you’ve seen a test for star movement fail before implementation and pass afterward, and the stars scroll behind the controllable sleigh. |
| **AI skill** | Give AI reusable project instructions and use them to follow a test-driven development (TDD) workflow. |
| **Example prompt** | Implement infinitely scrolling night sky to the background. Add stars to the night sky. Stars are white dots with slight variation in size |
| **Starting point** | Your game from previous day or example from `examples/day-2`|
| **Optional bonus** | Give some stars a different brightness. |

### Day 4 — Rooftops ahead

| | |
|---|---|
| **Task** | Add simple rooftops and chimneys that scroll across the bottom of the screen. |
| **Done when** | The rooftop test passes, rooftops keep coming, and each chimney moves with its rooftop. |
| **AI skill** | Analyze existing behaviour and build on top of it |
| **Example prompt** | We need to add moving rooftops to the game. Analyze the game first and tell how we could easily add this to existing behaviour. Don't implement changes before I have given permission to do so |
| **Starting point** | Your game from previous day or example from `examples/day-3`|
| **Optional bonus** | Alternate between different type of buildings |

### Day 5 — Diagram the game and leave a handover

| | |
|---|---|
| **Task** | Use AI to create a small flowchart in `ARCHITECTURE.md` showing how keyboard input reaches the game rules and changes what gets drawn. Use Mermaid or plain text. Check the arrows against the code, then add short handover notes on how to open the game and where to find and run the tests. Link to the handover from `AGENTS.md`. |
| **Done when** | The diagram and notes match your files, and a fresh AI session can use them to tell you where to change sleigh movement and how to run its tests. |
| **AI skill** | Turn code into a diagram, verify that it reflects how the game works, and save it for future sessions. |
| **Example prompt** | Implement ARCHITECTURE.md. It has short explain how the game works. Implement sequence diagram that shows how player input ends up to sleigh movement in different systems. Use mermaid syntaxt for charts. Add new step to our AGENTS.md to update ARCHITECTURE.md if required. |
| **Starting point** | Your game from previous day or example from `examples/day-4`|
| **Optional bonus** | Add a second diagram showing how the movement tests exercise the game rules without drawing a frame. |

This is the start point of doing each task in their own session if you haven't already done so. Handover is done via documentation like `ARCHITECTURE.md`.


### Day 6 — Speak the same language

| | |
|---|---|
| **Task** | Use AI to draft a `GLOSSARY.md` with three to five game terms, such as *sleigh*, *rooftop*, and *chimney*. Agree on one name for each concept and link the glossary from `AGENTS.md`. |
| **Done when** | Each entry has a short definition in game terms, and you’ve used the glossary in a prompt about the game. |
| **AI skill** | Establish shared vocabulary so you and your AI agent mean the same thing when discussing a feature. |
| **Example prompt** | Create GLOSSARY.md. In this glossary we will have terms that we use when developing the game. Each term has explanation. Add instructions to use GLOSSARY.md into AGENTS.md. In first version of glossary we have sleigh that references to player and game world that references to actual game window. |
| **Starting point** | Your game from previous day or example from `examples/day-5`|
| **Optional bonus** | Ask AI to spot an inconsistent term in the code or docs and suggest a clearer name. No rename is required. |

### Day 7 — Presents away

| | |
|---|---|
| **Task** | Add a key that drops a present from the sleigh. Before coding, try to figure out different requirements for how present should fall and what happens when it leaves the screen |
| **Done when** | Pressing the drop key releases a present that falls and disappears off-screen. Holding the key and pressing it again mid-drop behave as you agreed. |
| **AI skill** | Ask AI to surface ambiguous requirements instead of silently turning guesses into code. |
| **Example prompt** | Implement dropping the present when player press space bar. We need to plan how the present drops and refine missing requirements. Lets plan first and implement after that  |
| **Starting point** | Your game from previous day or example from `examples/day-6`|
| **Optional bonus** | Add trailing line effect for the present when it drops |

### Day 8 — Special delivery

| | |
|---|---|
| **Task** | Add a visible score for deliveries. Ask AI to suggest examples of hits, misses, and cases where one present might score twice. Decide what counts as a delivery and turn those examples into tests before implementing the rule. |
| **Done when** | A present entering a chimney scores once. A miss doesn’t score, and the total is visible while you play. |
| **AI skill** | Turn edge cases into tests that describe the intended behaviour, not just the easiest implementation. |
| **Example prompt** | Presents need to give player score. Score has to be visible in top right corner of the game world. Present is delivered when it hits the chimney. Once present hits the chimney, it disappears and adds 1 to the score |
| **Starting point** | Your game from previous day or example from `examples/day-7`|
| **Optional bonus** | Show a brief `+1` above the chimney after a delivery. |

### Day 9 — Pause for a moment

| | |
|---|---|
| **Task** | Pause the game while its tab is hidden. Ask AI which API fits your stack, confirm its advice in the official docs. For plain browser JavaScript, look at the Page Visibility API. |
| **Done when** | Switching away pauses the game. When you return, play resumes without the sleigh, rooftops, or presents jumping ahead. |
| **AI skill** | Check AI’s API advice against primary documentation and a small experiment. |
| **Example prompt** | We need to add feature where game pauses when browser tab is not active. Is there browser API that fits the purpose? |
| **Starting point** | Your game from previous day or example from `examples/day-8`|
| **Optional bonus** | Add a keyboard shortcut to pause and resume while the tab is visible. |

### Day 10 — Start again

| | |
|---|---|
| **Task** | Add a restart control. Ask AI to compare two approaches, such as resetting the current run or creating a fresh one. Pick the one that best fits your code. |
| **Done when** | Restarting sets the score to zero, clears falling presents, and lets you start delivering again without reloading the page. |
| **AI skill** | Ask for concrete trade-offs before choosing an implementation. |
| **Example prompt** | Lets implement restart. Give me couple ideas how we could implement the restart for the game. |
| **Starting point** | Your game from previous day or example from `examples/day-9`|
| **Optional bonus** | Add a best-score display that stays visible across restarts. |

### Day 11 — Those nasty birds!

| | |
|---|---|
| **Task** | Implement flying birds as enemies. After birds have been implemented, implement hit detection and player taking damage|
| **Done when** | There are birds flying from the edge of the screen, and their hit is detected and player loses life |
| **AI skill** | Implement feature in smaller increments |
| **Example prompt** | Lets implement flying birds in two steps. In first step we implement birds that fly from the edge of the screen. After I have verified they work, we implement hit detection and player losing life. Life will be visible as hearts in game screen  |
| **Starting point** | Your game from previous day or example from `examples/day-10`|
| **Optional bonus** |  Add floating power up that gives player short immunity |

### Day 12 — Follow the evidence

| | |
|---|---|
| **Task** | Example game seems to have a bug. A lower score can overwrite a higher score when the game is open in two tabs. Try to find the cause of this bug. Alternatively try to figure out if your game has any bugs that should be fixed  |
| **Done when** | The regression test fails before the fix and passes after it. Bug is fixed|
| **AI skill** | Use reproduction steps and observations to investigate a bug rather than asking AI to guess or rewrite the code. |
| **Example prompt** | Bug report: Highscores can be overwritten when game is played in two different tabs. Find the root cause of this bug, explain it to me and suggest the fix. |
| **Starting point** | Example from `examples/day-11`. Alternatevily you can figure out if your own game has bugs.|
| **Optional bonus** | Ask for broader bug report. Ask AI to explain possible bugs, when they can happen and recommend the fixes |

### Day 13 — Tidy the workshop

| | |
|---|---|
| **Task** | Ask AI to improve strcuture and readability of your code. Ask for suggestions and implement one of the suggested changes |
| **Done when** | Parts of your code now have better structure and readability |
| **AI skill** | Improve the quality of code base with AI |
| **Example prompt** | How could we improve structure and readability of our game code? Give me some suggestions |
| **Starting point** | Your game from previous day or example from `examples/day-12`|
| **Optional bonus** | Implement some more (or all) of suggested changes |

### Day 14 — Look at this photograph

| | |
|---|---|
| **Task** | Take a sceenshot of your game. Use a drawing program to draw improvements you want to see (i.e with UI or visual effects). Ask AI to check that screenshot and implement requested changes|
| **Done when** | AI has implemented all improvements from your screenshot |
| **AI skill** | Give AI image to work with |
| **Example prompt** | Check @santa-game-improvements.png, I have added couple improvements into that picture that I want to implement|
| **Starting point** | Your game from previous day or example from `examples/day-13`|
| **Optional bonus** | Ask AI to generate preview of the changes as image before making the changes |


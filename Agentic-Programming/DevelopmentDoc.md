# Color Flood – Development Document

## 1. Purpose

The purpose of this project is to develop a browser-based puzzle game called Color Flood using JavaScript and Phaser. The game is inspired by the Phaser Flood Fill Game example.The player's objective is to transform the entire grid into one color before running out of moves.The project will apply object-oriented programming principles, including the Single Responsibility Principle (SRP) and Interface Segregation Principle (ISP), through the use of independent classes and specialized AI coding agents.

### Reference

https://phaser.io/oss/examples/v4.1.0/games/flood%20fill/view/flood-fill

## 2. Design

### Game requirements

- Generate a randomized grid with the dimensions defined by the selected difficulty.
- Provide six selectable colors at every difficulty.
- Start the player in the top-left corner.
- Start each game with the move allowance defined by the selected difficulty.
- Expand the connected region using a flood-fill algorithm.
- Fit the board to the available play area at every difficulty.
- Display the remaining number of moves.
- Display one results pop-up when a game ends.
- Allow the player to restart at the current difficulty or return to the main menu to choose another.

Future improvements include undo functionality and tile animations.

### Difficulty selection

Difficulty selection is the proposed second major revision. Implementation begins after the human programmer approves this specification.

| Difficulty | Board dimensions | Tile count | Starting moves |
|---|---|---:|---:|
| Easy | 8 × 8 | 64 | 20 |
| Normal (default) | 14 × 14 | 196 | 25 |
| Hard | 18 × 18 | 324 | 30 |

- The main menu displays a difficulty selector with Easy, Normal, and Hard. Normal is selected on initial load and after a page reload.
- Selecting a difficulty updates the menu choice. **Start Game** uses that choice for both board dimensions and starting moves. The difficulty stays fixed for the gameplay session.
- **Restart Game** regenerates the board at the same dimensions, restores that difficulty's full move allowance, and clears move history and the prior result.
- **Return to Menu** ends the current session and shows the last selected difficulty for the current page. The player can keep it or choose a different difficulty before starting another game.
- Each difficulty uses the same six colors and the same top-left origin, orthogonal flood fill, move accounting, and victory and defeat rules.
- The gameplay view calculates tile size and placement from the actual row and column counts. It renders the entire grid with square tiles and a visible top-left marker. The board and controls remain usable at desktop and narrow widths, including after changing difficulties or resizing the browser.

### Main menu and scene flow

Difficulty selection extends the main menu introduced in the first major revision.

- On page load, open the main menu and display the **Color Flood** title, the difficulty selector, a **Start Game** button, and a **How to Play** button.
- **How to Play** opens a separate instructions screen within `MenuScene`. Explain that choosing a color recolors the region connected to the top-left tile and absorbs adjacent tiles of the chosen color through horizontal or vertical connections. The player wins by making the board one color within the selected difficulty's move allowance. Selecting the current color costs no move. A **Back to Menu** button returns to the title screen and preserves the menu selection.
- **Start Game** switches to `ColorFloodScene` and begins an active game with a randomized board, the dimensions and move allowance of the selected difficulty, and empty move history.
- **Return to Menu** ends an active game and opens the main menu. After victory or defeat, the pop-up's **Main Menu** button performs the same transition. The next **Start Game** opens a fresh session.
- **Restart Game** starts a fresh board at the same difficulty directly in the gameplay scene.
- Each scene activates its own controls. When switching scenes, clean up the outgoing scene's input handlers so repeated menu visits leave one set of controls and one response per click.

### Inputs and outputs

| Inputs | Expected outputs |
|---|---|
| Color selection | Connected tiles change color. |
| Valid move | Move counter decreases by one. |
| Current color selection | Board and move counter remain unchanged. |
| Uniform board | A victory pop-up appears, including on the final move. |
| Zero moves with incomplete board | A defeat pop-up appears. |
| Play Again in the results pop-up | The pop-up closes and a fresh game starts at the same difficulty. |
| Main Menu in the results pop-up | The pop-up closes and the main menu opens with the previous difficulty selected. |
| Restart button | The board, move counter, history, and result reset at the current difficulty. |
| Open or reload the game in a browser | The main menu displays the title and both menu buttons, with Normal selected. |
| Select a difficulty | The menu displays the new choice and uses it for the next game. |
| How to Play button | The instructions screen is displayed. |
| Back to Menu button | The title screen is displayed with the previous choice selected. |
| Start Game button | The gameplay scene displays a new board and the starting moves for the selected difficulty. |
| Return to Menu button | The gameplay session ends and the title screen is displayed, with the selector available for the next game. |
| Resize the browser | The board fits the available space and all tiles and controls remain usable. |

### Constraints

- Only horizontally and vertically connected tiles can participate in flood fill.
- Disconnected tiles must not change incorrectly.
- Remaining moves must never become negative.
- Selecting the current color must not consume a move.
- A victory on the final available move must count as a win.
- Gameplay input stops when the game reaches victory or defeat. After the result, the player uses **Play Again** or **Main Menu** in the pop-up.

### End-of-game results pop-up

This is the proposed third major revision. Implementation begins after the human programmer approves this specification.

- Show a **Victory** or **Defeat** pop-up over the final board. Display the selected difficulty, moves used, and moves remaining. Moves used counts accepted moves and equals the starting allowance minus the remaining moves.
- Dim the background and block pointer and keyboard interaction with the board and the controls behind the pop-up. Focus moves into the pop-up when it opens and stays within its controls until the player chooses an action.
- **Play Again** closes the pop-up and generates a fresh board at the same difficulty, with the full move allowance, empty move history, and active gameplay. **Main Menu** closes the pop-up and returns to the existing difficulty selector.
- Show the pop-up once per game. Repeated rendering or input after the result leaves the same pop-up in place. Clear the pop-up and its input handlers when the player starts again or leaves the gameplay scene.

### Game state transitions

| Current state | Event or condition | Next state and behavior |
|---|---|---|
| Main menu | Start Game | Active at the selected difficulty. |
| Active | Accepted move makes the board uniform | Victory. Show one victory pop-up, even when zero moves remain. |
| Active | Accepted move leaves an incomplete board and zero moves | Defeat. Show one defeat pop-up. |
| Active | Accepted move leaves an incomplete board and moves remain | Active with the board and counter updated. |
| Active | Invalid or current-color selection | Active with the board and move count unchanged. |
| Active | Restart Game or Return to Menu | Start a fresh game at the same difficulty or open the menu. |
| Victory or defeat | Underlying gameplay input or repeated rendering | Keep the final board, result, and single pop-up. |
| Victory or defeat | Play Again | Clear the pop-up and start an active game at the same difficulty. |
| Victory or defeat | Main Menu | Clear the pop-up and open the menu with the previous selection. |

### Object-oriented class design

| Type | Responsibility |
|---|---|
| DifficultySettings | Read-only preset data containing the difficulty name, rows, columns, and starting moves. One shared set of presets defines Easy, Normal, and Hard. |
| GameController | Coordinates game logic and game states. Retains the selected preset for the session and uses it to initialize or restart the board and move manager. |
| Board | Generates and manages a randomized grid using the supplied dimensions and the shared six-color palette. Exposes the dimensions of the current grid. |
| Tile | Stores individual tile properties. |
| FloodFill | Executes orthogonal flood fill from the top-left using the current board's bounds and tile operations. |
| MoveManager | Tracks remaining moves and move history. Uses the supplied starting move count when initialized or reset. |
| GameUI | Presents the board, controls, and move count through the gameplay view. Forwards the controller's terminal outcome and read-only result summary to the view. |
| GameResultPopup | Displays and dismisses the modal result, its summary, and the background dimming. Invokes the supplied Play Again and Main Menu actions. |
| ColorFloodScene | Hosts the gameplay session, passes the selected preset to `GameController`, and implements the gameplay view. Sizes and draws the board in Phaser using the board view's dimensions. Handles the transition back to the menu. |
| MenuScene | Displays the title, instructions, and difficulty selector. Tracks the menu selection and passes the selected preset when starting gameplay. |

The browser entry point registers both Phaser scenes and starts `MenuScene` first. When the player starts, `MenuScene` passes the selected preset to `ColorFloodScene`. The gameplay scene creates a `GameController` with that preset and a `GameUI` for the session. The controller supplies only the dimensions to `Board` and the move allowance to `MoveManager`. The scene renders from the board view and releases the session on shutdown when the player returns to the menu.

### UML class diagram

```mermaid
classDiagram
    class PhaserScene["Phaser.Scene"]
    class MenuScene
    class ColorFloodScene
    class DifficultySettings {
        <<value object>>
        name
        rows
        columns
        startingMoves
    }
    class GameUI
    class GameResultPopup {
        show(summary, onPlayAgain, onMainMenu)
        dismiss()
    }
    class GameplayView {
        <<interface>>
        renderBoard(board)
        renderColorControls(colors, onColorSelected)
        renderRemainingMoves(remainingMoves)
        renderResult(gameState, summary)
        renderRestartControl(onRestart)
    }
    class GameController
    class Board
    class Tile
    class FloodFill
    class MoveManager

    PhaserScene <|-- MenuScene
    PhaserScene <|-- ColorFloodScene
    MenuScene ..> DifficultySettings : selects preset
    MenuScene ..> ColorFloodScene : Start Game with preset
    ColorFloodScene ..> MenuScene : Return to Menu
    ColorFloodScene ..> DifficultySettings : passes preset
    ColorFloodScene ..|> GameplayView : implements
    ColorFloodScene *-- GameUI : creates for session
    ColorFloodScene *-- GameResultPopup : presents terminal result
    ColorFloodScene ..> GameController : creates for session
    GameUI ..> GameplayView : renders through
    GameUI --> GameController : forwards input and reads state
    GameController --> DifficultySettings : retains for restart
    GameController *-- Board : supplies dimensions
    GameController *-- FloodFill
    GameController *-- MoveManager : supplies starting moves
    FloodFill ..> Board : uses current bounds and tiles
    Board *-- Tile
```

`DifficultySettings` represents preset data. `GameplayView` represents the existing JavaScript adapter contract. Menu navigation belongs to the Phaser scenes.

### SOLID principles

`GameController` determines the outcome and provides the selected difficulty and move totals. `ColorFloodScene` handles input blocking and scene transitions. It connects the pop-up actions to the existing restart and menu flows. `GameResultPopup` receives only the result summary and two action callbacks. Gameplay rules and difficulty settings stay in their existing classes.

**Single Responsibility Principle.** Preset data defines the difficulty values. `MenuScene` owns selection and navigation. `GameController` coordinates the configured game and its restart behavior. `Board` manages the grid, `MoveManager` manages moves, and `FloodFill` applies the same algorithm at any supported size. `ColorFloodScene` owns rendering and scaling.

**Interface Segregation Principle.** `Board` receives dimensions and `MoveManager` receives a starting move count. `FloodFill` uses the current board bounds, tile lookup, and tile-color operations. `GameUI` uses the gameplay view's five rendering methods, and the renderer reads board dimensions and colors from the read-only board view.

## 3. Methods of execution and validation

The application will be developed using three specialized AI coding agents under the supervision of the human programmer.

### Agent 1: Developer

- Implement features according to this development document.
- Maintain the object-oriented class structure.
- Implement corrections identified by the Evaluator and Tester.
- Explain significant code changes.

### Agent 2: Evaluator

- Review the Developer's implementation.
- Compare the implementation against the project requirements.
- Verify compliance with SRP and ISP.
- Report design violations and possible bugs.
- Recommend corrections without directly modifying application code.

### Agent 3: Tester

- Execute automated and manual tests.
- Verify the flood-fill algorithm.
- Test the move counter and game states.
- Test invalid inputs and boundary conditions.
- Record actual test results and report failures.

### Human programmer

The human programmer defines the application requirements, supervises the agents, reviews their results, approves changes and uploads completed milestones to GitHub.

### Development pipeline

Human requirements → Developer → Evaluator → Tester → Human approval

If an issue is identified, it is returned to the Developer for correction and evaluated and tested again.

### Validation requirements

| Test | Expected result |
|---|---|
| Board generation | Each difficulty generates the expected dimensions and tile count using only the six allowed colors. |
| Flood-fill operation | Correct connected region changes color. |
| Diagonal connection | Diagonal-only tiles are excluded. |
| Valid color selection | Exactly one move is consumed. |
| Invalid color selection | No move is consumed. |
| Victory condition | One victory pop-up is displayed. |
| Final-move victory | The victory pop-up appears with zero moves remaining. |
| Defeat condition | One defeat pop-up is displayed. |
| Restart | Game state resets correctly. |

#### Main menu validation

Run the existing automated suite for gameplay regressions and verify the scene flow in a browser.

| Test | Expected result |
|---|---|
| Initial browser load and reload | **Color Flood**, **Start Game**, **How to Play**, and the selector appear with Normal selected. Gameplay controls are inactive until the player starts. |
| Open How to Play | The instructions screen explains the objective, top-left origin, orthogonal flood fill, move limit, and free same-color selection. |
| Back from instructions | **Back to Menu** restores the title screen, both menu buttons, and the previous difficulty choice. |
| Start Game | The app switches to `ColorFloodScene`. Board dimensions and starting moves match the selected preset. The game starts with empty move history and no result. A valid color choice consumes one move. |
| Return during an active game | After making a move, **Return to Menu** restores the title screen and hides the board and gameplay controls. |
| Return after victory and defeat | The pop-up's **Main Menu** button works in each terminal state. The next **Start Game** displays an active game at the chosen difficulty with its full move allowance and the result cleared. |
| Start again after leaving a game | A fresh board and empty move history replace the prior session. The new board dimensions and moves reflect the current menu choice. |
| Restart in gameplay | **Restart Game** resets the board, moves, history, and result while keeping the difficulty and gameplay scene active. |
| Repeat scene transitions | After several menu-to-gameplay round trips, only the active scene's controls respond and each valid color click consumes exactly one move. |
| Review scene responsibilities | `MenuScene` is a separate Phaser scene. `ColorFloodScene` continues to use `GameUI` for gameplay presentation, and the six existing classes retain their documented responsibilities. |

#### Difficulty validation

Run automated checks with deterministic boards for all three presets. In the browser, verify menu selection, scene transitions, and graphical scaling at each difficulty.

| Test | Expected result |
|---|---|
| Default selection | A fresh page load and a reload select Normal. Starting immediately gives a 14 × 14 board, 196 tiles, and 25 moves. |
| Board dimensions and tile count | Easy generates 8 rows × 8 columns with 64 tiles, Normal generates 14 × 14 with 196 tiles, and Hard generates 18 × 18 with 324 tiles. Every tile uses an allowed color. |
| Move limits | Easy starts at 20, Normal at 25, and Hard at 30. Each accepted color change consumes one move, and selecting the current color or an invalid color consumes zero. An incomplete board loses at zero and the counter stays at zero. |
| Flood fill and final-move victory | All levels offer the same six colors. Deterministic boards verify top-left orthogonal fill, exclusion of diagonal-only and disconnected tiles, and correct bounds at the edges for every size. A board made uniform on the last move wins. |
| Difficulty selection and new session | Select Easy and start, return to the menu and select Hard, then repeat with Normal. Each new game uses the selected dimensions and move allowance, with empty history and a cleared result. |
| Restart at each difficulty | After a move and after reaching a terminal state, restart. The new board has the same dimensions, the starting allowance is restored, and the gameplay scene is active with empty history and no result. |
| Instructions and menu selection | Select a non-default difficulty, open **How to Play**, and return to the title. The selection persists. The instructions explain that the move limit depends on difficulty. |
| Graphical scaling | At desktop and narrow viewport widths, start each difficulty and resize the browser during play. The board shows all 64, 196, or 324 square tiles within the play area, with a visible top-left marker, no clipping or horizontal scrolling, and usable color and navigation controls. Repeat after switching difficulties. |

#### Results pop-up validation

Use deterministic board fixtures for outcomes and verify the modal in a browser.

| Test | Expected result |
|---|---|
| Active game | No pop-up or dimming overlay appears, and gameplay controls work. |
| Victory before the final move | One victory pop-up shows the difficulty, accepted moves used, and the correct positive remainder. |
| Defeat at the move limit | One defeat pop-up shows the difficulty, the full allowance used, and zero remaining. |
| Victory on the final move | Only a victory pop-up appears. Moves used equals the full allowance and moves remaining is zero. |
| Modal input and dimming | The final board is dimmed. Pointer and keyboard attempts to use background controls leave the board, counter, history, and result unchanged. Keyboard focus stays within the pop-up. |
| Repeated result rendering | Repeated renders and input attempts leave exactly one pop-up and one set of action handlers for the game. |
| Play Again after either outcome | For Easy, Normal, and Hard, the pop-up and dimming disappear, gameplay becomes interactive, and a fresh board uses the same dimensions and full allowance. History and result are cleared. A later result opens one new pop-up. |
| Main Menu after either outcome | The pop-up closes, the main menu retains the previous selection, and a different difficulty can start a new game with its own board size and allowance. |
| Main menu and difficulty regression | The existing instructions, difficulty selector, active-game navigation, board scaling, six-color palette, and flood-fill rules continue to work. |

All test results will be recorded after implementation.

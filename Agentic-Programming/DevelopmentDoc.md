# Color Flood – Development Document

## 1. Purpose

The purpose of this project is to develop a browser-based puzzle game called Color Flood using JavaScript and Phaser. The game is inspired by the Phaser Flood Fill Game example.The player's objective is to transform the entire grid into one color before running out of moves.The project will apply object-oriented programming principles, including the Single Responsibility Principle (SRP) and Interface Segregation Principle (ISP), through the use of independent classes and specialized AI coding agents.

### Reference

https://phaser.io/oss/examples/v4.1.0/games/flood%20fill/view/flood-fill

## 2. Design

### Game requirements

- Generate a randomized 14 × 14 grid.
- Provide six selectable colors.
- Start the player in the top-left corner.
- Allow a maximum of 25 moves.
- Expand the connected region using a flood-fill algorithm.
- Display the remaining number of moves.
- Display a victory or defeat message.
- Allow the player to restart the game.

Future improvements include difficulty selection, undo functionality and tile animations.

### Main menu and scene flow

The main menu is a proposed milestone. Implementation begins after the human programmer approves this specification.

- On page load, open the main menu and display the **Color Flood** title, a **Start Game** button, and a **How to Play** button.
- **How to Play** opens a separate instructions screen within `MenuScene`. Explain that choosing a color recolors the region connected to the top-left tile and absorbs adjacent tiles of the chosen color through horizontal or vertical connections. The player wins by making the board one color within 25 moves. Selecting the current color costs no move. A **Back to Menu** button returns to the title screen.
- **Start Game** switches to `ColorFloodScene` and begins a new game with a randomized 14 × 14 board, 25 moves, empty move history, and an active game state.
- **Return to Menu** is available throughout gameplay, including after victory or defeat. It ends the current session and switches back to the main menu. The next **Start Game** opens a fresh session.
- **Restart Game** continues to start a fresh session directly in the gameplay scene.
- Each scene activates its own controls. When switching scenes, clean up the outgoing scene's input handlers so repeated menu visits leave one set of controls and one response per click.

### Inputs and outputs

| Inputs | Expected outputs |
|---|---|
| Color selection | Connected tiles change color. |
| Valid move | Move counter decreases by one. |
| Current color selection | Board and move counter remain unchanged. |
| Uniform board | Victory message appears. |
| Zero moves with incomplete board | Defeat message appears. |
| Restart button | Board and move counter reset. |
| Open the game in a browser | The main menu displays the game title and both menu buttons. |
| How to Play button | The instructions screen is displayed. |
| Back to Menu button | The title screen is displayed. |
| Start Game button | The gameplay scene displays a new board and 25 remaining moves. |
| Return to Menu button | The gameplay session ends and the title screen is displayed. |

### Constraints

- Only horizontally and vertically connected tiles can participate in flood fill.
- Disconnected tiles must not change incorrectly.
- Remaining moves must never become negative.
- Selecting the current color must not consume a move.
- A victory on the final available move must count as a win.
- Gameplay must stop after a victory or defeat until the player restarts.

### Object-oriented class design

| Class | Responsibility |
|---|---|
| GameController | Coordinates game logic and game states. |
| Board | Generates and manages the grid. |
| Tile | Stores individual tile properties. |
| FloodFill | Executes the flood-fill algorithm. |
| MoveManager | Manages the remaining moves and move history. |
| GameUI | Displays the board, controls and game results. |
| ColorFloodScene | Hosts the gameplay session, implements the gameplay view used by `GameUI`, draws the board with Phaser, and handles the transition back to the menu. |
| MenuScene | Displays the title screen and instructions, handles navigation between them, and starts the gameplay scene. |

The browser entry point registers both Phaser scenes and starts `MenuScene` first. `MenuScene` requests the transition to `ColorFloodScene`, which creates the `GameController` and `GameUI` for that session. `ColorFloodScene` handles **Return to Menu** and releases the session when the scene shuts down. `GameUI` continues to use the existing gameplay view contract. The controller and its collaborators continue to enforce the game rules.

### Class diagram

```mermaid
classDiagram
    class PhaserScene["Phaser.Scene"]
    class MenuScene
    class ColorFloodScene
    class GameUI
    class GameplayView {
        <<interface>>
        renderBoard(board)
        renderColorControls(colors, onColorSelected)
        renderRemainingMoves(remainingMoves)
        renderResult(gameState)
        renderRestartControl(onRestart)
    }
    class GameController
    class Board
    class Tile
    class FloodFill
    class MoveManager

    PhaserScene <|-- MenuScene
    PhaserScene <|-- ColorFloodScene
    MenuScene ..> ColorFloodScene : Start Game
    ColorFloodScene ..> MenuScene : Return to Menu
    ColorFloodScene ..|> GameplayView : implements
    ColorFloodScene *-- GameUI : creates for session
    ColorFloodScene ..> GameController : creates for session
    GameUI ..> GameplayView : renders through
    GameUI --> GameController : forwards input and reads state
    GameController *-- Board
    GameController *-- FloodFill
    GameController *-- MoveManager
    FloodFill ..> Board : reads and recolors tiles
    Board *-- Tile
```

`GameplayView` represents the existing JavaScript adapter contract. Menu navigation belongs to the Phaser scenes.

### SOLID principles

**Single Responsibility Principle.** `MenuScene` owns menu presentation and navigation. `ColorFloodScene` owns gameplay presentation and the session lifecycle. The existing classes keep their focused responsibilities for game coordination, board management, tiles, flood fill, move tracking, and UI updates.

**Interface Segregation Principle.** `GameUI` uses the gameplay view's five rendering methods. `MenuScene` uses Phaser scene transitions to start gameplay. `FloodFill` uses board-reading and tile-color operations.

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
| Board generation | 196 tiles with valid colors. |
| Flood-fill operation | Correct connected region changes color. |
| Diagonal connection | Diagonal-only tiles are excluded. |
| Valid color selection | Exactly one move is consumed. |
| Invalid color selection | No move is consumed. |
| Victory condition | Victory message is displayed. |
| Final-move victory | Game registers a victory. |
| Defeat condition | Defeat message is displayed. |
| Restart | Game state resets correctly. |

#### Main menu validation

Run the existing automated suite for gameplay regressions and verify the scene flow in a browser.

| Test | Expected result |
|---|---|
| Initial browser load and reload | **Color Flood**, **Start Game**, and **How to Play** appear. Gameplay controls are inactive until the player starts. |
| Open How to Play | The instructions screen explains the objective, top-left origin, orthogonal flood fill, move limit, and free same-color selection. |
| Back from instructions | **Back to Menu** restores the title screen and both menu buttons. |
| Start Game | The app switches to `ColorFloodScene`. The board has 196 tiles with valid colors, 25 moves, empty move history, and no result. A valid color choice consumes one move. |
| Return during an active game | After making a move, **Return to Menu** restores the title screen and hides the board and gameplay controls. |
| Return after victory and defeat | **Return to Menu** works in each terminal state. The next **Start Game** displays an active game with 25 moves and the result cleared. |
| Start again after leaving a game | A fresh board and empty move history replace the prior session, and the move counter starts at 25. |
| Restart in gameplay | **Restart Game** resets the board, moves, history, and result while keeping the gameplay scene active. |
| Repeat scene transitions | After several menu-to-gameplay round trips, only the active scene's controls respond and each valid color click consumes exactly one move. |
| Review scene responsibilities | `MenuScene` is a separate Phaser scene. `ColorFloodScene` continues to use `GameUI` for gameplay presentation, and the six existing classes retain their documented responsibilities. |

All test results will be recorded after implementation.

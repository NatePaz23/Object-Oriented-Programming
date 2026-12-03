# Color Flood – Development Document

## 1. Purpose

The purpose of this project is to develop a browser-based puzzle game called Color Flood using JavaScript and Phaser. The game is inspired by the Phaser Flood Fill Game example.

The player's objective is to transform the entire grid into one color before running out of moves.

The project will apply object-oriented programming principles, including the Single Responsibility Principle (SRP) and Interface Segregation Principle (ISP), through the use of independent classes and specialized AI coding agents.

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

### Inputs and outputs

| Inputs | Expected outputs |
|---|---|
| Color selection | Connected tiles change color. |
| Valid move | Move counter decreases by one. |
| Current color selection | Board and move counter remain unchanged. |
| Uniform board | Victory message appears. |
| Zero moves with incomplete board | Defeat message appears. |
| Restart button | Board and move counter reset. |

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

### SOLID principles

**Single Responsibility Principle:** Each class performs a specific task. The flood-fill algorithm, board management, move tracking and graphical interface are separated.

**Interface Segregation Principle:** Each class receives access only to the methods required for its responsibility. For example, FloodFill uses board-reading and tile-color operations without depending on graphical interface methods.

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

All test results will be recorded after implementation.

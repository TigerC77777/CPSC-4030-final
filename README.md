
# CPSC 4030 Final Project

## Cell Behavior Exploration Dashboard

Created by Andrew Assaad and Chris Skelly.

## Project Overview

This interactive dashboard uses D3.js and U87 ground-truth cell tracking data to explore cell movement, track duration, and recorded cell outcomes.

## Visualizations

- Cell Positions and Tracks: Displays all cell positions and highlights selected tracks.
- Cell Movement Distribution: Uses box plots to compare movement distances, variability, and outliers.
- Track Duration and Recorded Outcomes: Displays observed track durations, cell divisions, and observations with no recorded future.

## Interactions

- Select multiple tracks by holding Ctrl.
- Compare selected tracks across all three visualizations.
- Filter recorded cell outcomes.
- Reset the track selection.
- Hover over selected data points for additional information.

## Improvements Based on Feedback

- Corrected scatterplot axes and maintained consistent scales.
- Preserved the overview of all cell positions.
- Added multiple track selection.
- Replaced the displacement-over-time graph with box plots.
- Improved rendering performance.
- Fixed filtering functionality.
- Improved dashboard layout and readability.

## How to Run

1. Download and extract the repository.
2. Open the project folder in VS Code.
3. Open index.html using Live Server.

## Technologies Used

- HTML
- CSS
- JavaScript
- D3.js
- CSV data

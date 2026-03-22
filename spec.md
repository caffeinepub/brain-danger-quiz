# OM Bike Rider - Indian Bike Driving Game

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- A 2D top-down / side-scrolling Indian bike driving game inspired by Indian Bike Driving 3D
- Main menu with "OM" branding (instead of ITK)
- Character selection screen with multiple rider characters
- Bike/vehicle selection (multiple mobs/vehicles to choose from)
- Gameplay: ride bike on Indian roads, avoid traffic, collect coins
- Different NPC mobs/vehicles on road (trucks, cars, autos, cycles, pedestrians)
- Speed boost, honk, headlights controls
- HUD showing speed, coins, distance, health
- Pause menu with OM branding
- Game over and restart screen
- Score/high score tracking stored in backend
- Settings: sound toggle, controls info
- Canvas-based 2D rendering with requestAnimationFrame

### Modify
Nothing (new project).

### Remove
Nothing (new project).

## Implementation Plan
1. Backend: Store high scores per player session, character/bike selection preferences
2. Frontend:
   - Main menu with OM logo and navigation
   - Character selection UI (4-6 characters: rider styles)
   - Bike/vehicle selection UI (4-6 vehicles: Royal Enfield style, scooter, sports bike, truck)
   - Main game canvas: side-scrolling road, player bike, NPC traffic mobs
   - Controls: Arrow keys / WASD for movement, Space for horn/boost
   - HUD overlay: speed meter, coins, distance, health bar
   - Particle effects for dust, engine smoke
   - Pause screen with OM menu branding
   - Game over screen with score and restart
   - Local high score display

# Graph Report - servantech-portfolio  (2026-12-20)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 162 nodes · 312 edges · 12 communities
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11

## God Nodes (most connected - your core abstractions)
1. `react` - 13 edges
2. `text()` - 11 edges
3. `frame()` - 11 edges
4. `SocRoom()` - 10 edges
5. `drawIncidentAlerts()` - 10 edges
6. `rr()` - 10 edges
7. `drawEdr()` - 10 edges
8. `App()` - 9 edges
9. `drawIncidentHost()` - 9 edges
10. `card()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `IncidentMode()`  [EXTRACTED]
  src/App.jsx → src/components/IncidentMode.jsx
- `App()` --calls--> `Panel()`  [EXTRACTED]
  src/App.jsx → src/components/Panel.jsx
- `SocRoom()` --calls--> `Ambience()`  [EXTRACTED]
  src/components/three/SocRoom.jsx → src/components/three/Ambience.jsx
- `App()` --calls--> `BootSequence()`  [EXTRACTED]
  src/App.jsx → src/components/BootSequence.jsx
- `App()` --calls--> `HoverTag()`  [EXTRACTED]
  src/App.jsx → src/components/HoverTag.jsx

## Import Cycles
- None detected.

## Communities (12 total, 0 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.14
Nodes (24): @react-three/fiber@^9.8.2, three@^0.187.0, @react-three/fiber, three, Rig(), Scene(), ScreenTracker(), target() (+16 more)

### Community 1 - "Community 1"
Cohesion: 0.11
Nodes (22): dependencies, gsap@^3.15.1, react@^19.3.1, react-dom@^19.3.1, devDependencies, tailwindcss@^4.3.5, @tailwindcss/vite@^4.3.5, vite@^8.4.4 (+14 more)

### Community 2 - "Community 2"
Cohesion: 0.28
Nodes (22): alertFrame(), drawIncidentAlerts(), drawIncidentHost(), drawIncidentTimeline(), row(), C, card(), chip() (+14 more)

### Community 3 - "Community 3"
Cohesion: 0.12
Nodes (18): runs-on, steps, environment, needs, runs-on, steps, name, url (+10 more)

### Community 4 - "Community 4"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, permissions (+4 more)

### Community 5 - "Community 5"
Cohesion: 0.27
Nodes (9): react, App(), hasWebGL(), ROOM, Scene, BootSequence(), HoverTag(), LABELS (+1 more)

### Community 6 - "Community 6"
Cohesion: 0.22
Nodes (11): AUTO, BLANK, FILES, HELP, L(), run(), ABOUT, ARTICLES (+3 more)

### Community 7 - "Community 7"
Cohesion: 0.25
Nodes (7): GitHub Pages'e yayınlama, İçeriği düzenleme, Kullanım, Performans, Yapı, Çalıştırma, Şervan Alkan · SOC Analyst Portfolio

### Community 8 - "Community 8"
Cohesion: 0.43
Nodes (6): Ambience(), CeilingLeds(), Dust(), Grids(), IdBadge(), LightCone()

### Community 9 - "Community 9"
Cohesion: 0.33
Nodes (4): gsap, LINES, NAV, PROFILE

### Community 10 - "Community 10"
Cohesion: 0.50
Nodes (4): Panel(), Line(), Prompt(), Terminal()

### Community 11 - "Community 11"
Cohesion: 0.67
Nodes (3): Field(), IncidentMode(), INCIDENT

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Community 5` to `Community 0`, `Community 1`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 11`?**
  _High betweenness centrality (0.184) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.13538461538461538 - nodes in this community are weakly interconnected._
- **Why does `gsap` connect `Community 9` to `Community 0`, `Community 1`, `Community 6`, `Community 10`, `Community 11`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.10869565217391304 - nodes in this community are weakly interconnected._
- **Why does `@react-three/fiber` connect `Community 0` to `Community 8`, `Community 1`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
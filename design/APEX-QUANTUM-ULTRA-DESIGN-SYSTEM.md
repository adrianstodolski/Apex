# APEX QUANTUM ULTRA - Professional Design System

## 🎯 Design Philosophy

**"Complexity as a Feature, Not a Bug"**

APEX QUANTUM ULTRA embraces the Bloomberg Terminal paradigm: professional traders demand information density, keyboard-driven workflows, and interfaces that signal expertise through complexity. This is NOT a consumer-friendly application—it's a professional tool that respects user competence.

---

## 🎨 Color Palette

### Primary Colors (Grayscale Foundation - 70% of UI)
```css
--color-black:        #0D0D0D   /* True black background */
--color-surface:      #1A1D23   /* Panel backgrounds */
--color-surface-alt:  #21262D   /* Subtle dividers */
--color-border:       #2D3139   /* Primary borders */
--color-border-hover: #3A3F48   /* Interactive borders */
--color-border-focus: #4A4F58   /* Focus states */
```

### Text Colors
```css
--text-primary:   #FFFFFF   /* Primary data */
--text-secondary: #8B949E   /* Labels, secondary info */
--text-muted:     #6A737D   /* Disabled, tertiary */
--text-inverse:   #0D0D0D   /* On accent backgrounds */
```

### Semantic Colors (30% of UI - Data States Only)
```css
--color-positive:  #2E865F   /* Green: Gains, Buy signals */
--color-negative:  #D32F2F   /* Red: Losses, Sell signals */
--color-warning:   #FF9500   /* Amber: Alerts, Bloomberg orange */
--color-info:      #2196F3   /* Blue: Information */
--color-accent:    #FF9500   /* Primary accent (Bloomberg heritage) */
```

### Usage Rules
- **NEVER use gradients** - flat colors only
- **NEVER use shadows** except 1px solid borders
- **Accent colors ONLY for data states**, never decoration
- Maintain **minimum 7:1 contrast** for critical data
- **4.5:1 contrast** for standard text

---

## 📐 Typography

### Font Stack
```css
/* Primary - IBM Plex Mono for all numerical data */
--font-mono: 'IBM Plex Mono', 'Consolas', 'SF Mono', 'Monaco', monospace;

/* Secondary - System fonts for UI labels */
--font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica', sans-serif;
```

### Font Sizes (Compact Scale)
```css
--text-9:  9px   /* Micro labels */
--text-10: 10px  /* Dense tables */
--text-11: 11px  /* Standard body */
--text-12: 12px  /* Emphasis */
--text-14: 14px  /* Headings */
--text-16: 16px  /* Major headings */
--text-20: 20px  /* Price display */
--text-24: 24px  /* Hero numbers */
```

### Typography Rules
- **ALWAYS use tabular figures** for numbers
- **Monospace for ALL numerical data**
- **Sans-serif ONLY for labels**
- **Line height: 1.2** for maximum density
- **Font weight: 400** (normal) or **700** (bold) only

### CSS Implementation
```css
.number {
  font-variant-numeric: tabular-nums lining-nums;
  font-feature-settings: "tnum" 1, "lnum" 1;
  font-family: var(--font-mono);
}
```

---

## 📦 Component Library

### 1. Buttons
```css
.btn-primary {
  background: var(--color-accent);
  color: var(--text-inverse);
  border: 1px solid var(--color-accent);
  padding: 4px 8px;
  font-size: var(--text-10);
  font-weight: 700;
  text-transform: uppercase;
}

.btn-secondary {
  background: var(--color-surface);
  color: var(--text-secondary);
  border: 1px solid var(--color-border);
  padding: 4px 8px;
  font-size: var(--text-10);
}

/* Hover: 10% opacity change only, NO animation */
.btn:hover {
  opacity: 0.9;
}

/* Focus: Solid outline */
.btn:focus {
  outline: 1px solid var(--color-accent);
  outline-offset: -1px;
}
```

### 2. Tables (Core Component)
```css
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-10);
}

.data-table th {
  text-align: left;
  color: var(--text-secondary);
  font-weight: 400;
  padding: 2px 4px;
  border-bottom: 1px solid var(--color-border);
}

.data-table td {
  padding: 2px 4px;
  border-bottom: 1px solid var(--color-surface-alt);
}

/* NO vertical gridlines */
/* Zebra striping at 5% opacity */
.data-table tr:nth-child(even) {
  background: rgba(255, 255, 255, 0.02);
}

.data-table tr:hover {
  background: var(--color-black);
}
```

### 3. Cards/Panels
```css
.panel {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 8px;
  /* NO border-radius or minimal 2px max */
}

.panel-header {
  font-size: var(--text-10);
  color: var(--text-secondary);
  text-transform: uppercase;
  font-weight: 700;
  margin-bottom: 4px;
}
```

### 4. Forms
```css
input, select {
  background: var(--color-black);
  border: 1px solid var(--color-border);
  color: var(--text-primary);
  padding: 2px 4px;
  font-size: var(--text-11);
  font-family: var(--font-mono);
}

input:focus, select:focus {
  outline: 1px solid var(--color-accent);
  outline-offset: -1px;
}
```

---

## 📊 Data Visualization

### Chart Guidelines
- **Line thickness: 1px** maximum
- **Grid lines:** 1px in `#2D3139` (dark) or `#E0E0E0` (light)
- **No backgrounds** in charts
- **No gradients** in data viz
- **Minimal axes** - remove if redundant
- **Sparklines** at text x-height

### Color Usage in Charts
```css
/* Positive/Negative only */
.chart-positive { stroke: #2E865F; }
.chart-negative { stroke: #D32F2F; }
.chart-neutral  { stroke: #8B949E; }

/* Multiple series - use opacity */
.series-1 { opacity: 1.0; }
.series-2 { opacity: 0.7; }
.series-3 { opacity: 0.5; }
```

---

## 🔲 Layout System

### Grid
- **Base unit: 4px** (strict)
- **Column grid: 12 columns**
- **Gutter: 8px**
- **Margin: 8px**
- **Max width: 1920px**

### Spacing Scale
```css
--space-1: 4px
--space-2: 8px
--space-3: 12px
--space-4: 16px
--space-5: 20px
--space-6: 24px
```

### Panel Sizes
```css
/* Fixed widths for consistency */
--panel-xs: 240px   /* Minimum panel */
--panel-sm: 320px   /* Side panels */
--panel-md: 480px   /* Medium panels */
--panel-lg: 640px   /* Large panels */
--panel-xl: 960px   /* Main content */
```

### Density Modes
```css
/* Dense Mode (Default) */
.dense {
  --row-height: 20px;
  --padding: 2px;
  --gap: 1px;
}

/* Normal Mode */
.normal {
  --row-height: 24px;
  --padding: 4px;
  --gap: 2px;
}
```

---

## 🎯 Interaction Patterns

### Keyboard Shortcuts (Required)
```
F1-F12        Quick actions
Ctrl+1-9      Switch layouts
Tab           Navigate panels
Shift+Tab     Reverse navigate
Enter         Execute action
Esc           Cancel/Close
Arrow Keys    Navigate data
Space         Toggle selection
```

### Focus Management
- **Visible focus** indicators always
- **Tab order** follows reading order
- **Focus trap** in modals
- **Skip links** for navigation

### Data Updates
- **Real-time** updates without flicker
- **Changed values** flash briefly
- **No animations** except data changes
- **Immediate feedback** on all actions

---

## 💼 Professional Components

### 1. Order Book
```
┌─────────────────────────┐
│ ORDER BOOK              │
├─────────┬────────┬──────┤
│ PRICE   │ SIZE   │ TOTAL│
├─────────┼────────┼──────┤
│ 48235.0 │ 1.234  │ 59.5K│  <- Red (Asks)
│ 48234.5 │ 0.987  │ 47.6K│
├─────────┼────────┼──────┤
│ 48234.0 │ 2.345  │ 113K │  <- Green (Bids)
│ 48233.5 │ 1.456  │ 70.2K│
└─────────┴────────┴──────┘
```

### 2. Technical Indicators
```
RSI(14)     67.45  NEUTRAL  ↑2.3%
MACD        234.56 BUY      ↑5.1%
BB(20,2)    48100  SELL     ↓1.2%
EMA(50)     47890  BUY      ↑3.4%
```

### 3. Whale Transactions
```
TIME     WALLET      TYPE   SIZE    VALUE
14:32:01 0x742d...  BUY    125.45  $6.05M
14:31:45 0x8f3a...  SELL   87.23   $4.21M
```

---

## 🚫 Anti-Patterns (NEVER DO)

### Visual
- ❌ Gradients
- ❌ Drop shadows
- ❌ Rounded corners > 2px
- ❌ Animations (except data)
- ❌ Decorative graphics
- ❌ Icons without text
- ❌ Bright colors
- ❌ Transparency effects

### Typography
- ❌ Script/display fonts
- ❌ Variable width numbers
- ❌ Centered text in tables
- ❌ ALL CAPS body text
- ❌ Light font weights < 400

### Layout
- ❌ Excessive whitespace
- ❌ Center-aligned layouts
- ❌ Floating elements
- ❌ Overlapping panels
- ❌ Auto-hiding elements

---

## ✅ Best Practices

### Performance
1. **Virtual scrolling** for large datasets
2. **Debounced updates** at 100ms
3. **Web Workers** for calculations
4. **Canvas** for charts > 1000 points
5. **IndexedDB** for client-side caching

### Accessibility
1. **WCAG AA** minimum compliance
2. **Screen reader** announcements
3. **Keyboard-only** navigation
4. **High contrast** mode support
5. **Reduced motion** respected

### Data Display
1. **Right-align** numbers
2. **Consistent decimals** per column
3. **Abbreviate large numbers** (1.2M, 1.2B)
4. **Color + icon** for states
5. **Monospace** for all numbers

---

## 📱 Responsive Behavior

### Breakpoints
```css
/* Professional traders use multiple monitors */
--screen-sm: 1280px  /* Minimum supported */
--screen-md: 1920px  /* Standard */
--screen-lg: 2560px  /* Wide */
--screen-xl: 3840px  /* Ultra-wide */
```

### Multi-Monitor Support
- **Detachable panels** via drag
- **Window linking** by color group
- **Persistent layouts** per user
- **Synchronized scrolling** option
- **Cross-monitor data** correlation

---

## 🎨 Example Implementation

```html
<!-- Main Dashboard Panel -->
<div class="panel">
  <div class="panel-header">MARKET OVERVIEW</div>
  <table class="data-table">
    <thead>
      <tr>
        <th>SYMBOL</th>
        <th class="text-right">PRICE</th>
        <th class="text-right">CHANGE</th>
        <th class="text-right">VOLUME</th>
      </tr>
    </thead>
    <tbody>
      <tr class="hover-row">
        <td class="text-warning">BTC</td>
        <td class="text-right number">48,234.56</td>
        <td class="text-right text-positive">
          ▲ 2.34%
        </td>
        <td class="text-right number">1.23B</td>
      </tr>
    </tbody>
  </table>
</div>
```

---

## 🏗️ File Structure

```
/apex-quantum-ultra/
├── /components/
│   ├── /tables/
│   ├── /charts/
│   ├── /panels/
│   └── /forms/
├── /styles/
│   ├── variables.css
│   ├── reset.css
│   ├── typography.css
│   └── components.css
├── /utils/
│   ├── formatters.js
│   ├── calculations.js
│   └── validators.js
└── /constants/
    ├── colors.js
    ├── sizes.js
    └── shortcuts.js
```

---

## 🚀 Implementation Checklist

### Phase 1: Foundation
- [ ] Color system implementation
- [ ] Typography setup with IBM Plex Mono
- [ ] Base component library
- [ ] Grid system
- [ ] Keyboard navigation

### Phase 2: Core Components
- [ ] Data tables with virtual scrolling
- [ ] Order book component
- [ ] Price ticker
- [ ] Technical indicators panel
- [ ] Portfolio metrics

### Phase 3: Advanced Features
- [ ] Real-time WebSocket updates
- [ ] Multi-monitor support
- [ ] Layout persistence
- [ ] Keyboard shortcuts
- [ ] Export functionality

### Phase 4: Polish
- [ ] Performance optimization
- [ ] Accessibility audit
- [ ] Cross-browser testing
- [ ] Documentation
- [ ] User training materials

---

## 📌 Remember

> "The Bloomberg Terminal is famously 'user-hostile' by design. Its complexity signals professional competence. Users take pride in mastering the 'ugly' interface. This is our north star."

**APEX QUANTUM ULTRA** is not trying to be beautiful—it's trying to be powerful, dense, and professional. Every pixel should serve a purpose. Every color should convey data. Every interaction should be instantaneous.

This is Wall Street, not Silicon Valley. Act accordingly.

---

*Design System Version 1.0 - Based on Bloomberg Terminal UX Principles*
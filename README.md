# Budget Calculator - Enhanced Trip Expense Tracker

### Project Overview

Build a **comprehensive expense tracking system** that turns a raw CSV export of your expense data into:

1. **Interactive React Dashboard** with advanced visualizations, dark mode, and real-time balance calculations
2. **Enhanced Data Processing** with support for notes, strikethrough indicators, and optimized performance
3. **Beautiful UI/UX** with Material-UI components, FontAwesome icons, and smooth animations

The system features a powerful React-TypeScript frontend with advanced data visualization, theme switching, and interactive elements that make expense tracking intuitive and visually appealing.

---

## ✨ Key Features

### 🎨 **Enhanced UI/UX**
- **Dark/Light Mode Toggle** - Seamless theme switching with optimized contrast
- **Interactive Dashboard** - Four main sections with emoji indicators:
  - 💰 Net Balances
  - 📊 Balances Chart  
  - 🥧 Spending by Category (with FontAwesome icons)
  - 📋 Items Table
- **Responsive Design** - Works beautifully on desktop and mobile
- **Performance Optimized** - React.memo, efficient re-rendering, and cached calculations

### 📊 **Advanced Data Visualization**
- **Color-coded Delta Bubbles** - Visual indicators for expense amounts with intelligent color scaling
- **Category Icons** - FontAwesome icons for intuitive expense categorization
- **Interactive Charts** - Recharts-powered pie charts and bar graphs
- **Smart Color Scaling** - Optimized color ranges for better visibility in both themes

### 🔧 **Interactive Features**
- **Double-click Item Notes** - View detailed notes for each expense item
- **Strikethrough Indicators** - Visual indication of who has already paid
- **Demo Data Button** - Instant loading of sample data for testing
- **Alphabetical Sorting** - Consistent ordering of people in Split By columns
- **Enhanced Row Heights** - Optimized spacing for multi-person expense display

### 🎯 **Smart Data Processing**
- **Automatic Categorization** - Intelligent expense categorization (Food, Transport, Lodging, etc.)
- **Balance Calculations** - Real-time running balance calculations with credit tracking
- **Name Normalization** - Consistent handling of person names across the system
- **Note Integration** - Full support for expense notes from CSV data

---

## 🚀 Recent Enhancements (Latest Version)

### Performance Optimizations
- **React.memo Components** - Optimized re-rendering for large datasets
- **Theme Context Optimization** - Pre-defined theme objects with proper memoization
- **Color Caching** - Cached expensive gradient calculations
- **Efficient Data Processing** - Optimized dependency management

### UI/UX Improvements
- **Enhanced Dark Mode** - Deeper backgrounds (#0a0a0a) with improved contrast
- **Better Color Scaling** - Capped at $300 for optimal color distribution
- **Improved Typography** - Better text contrast and readability
- **Smooth Interactions** - Hover effects and visual feedback

### Interactive Features
- **Item Notes Dialog** - Double-click any item to view detailed notes
- **Text Selection Control** - Disabled on interactive elements for better UX
- **Enhanced Tooltips** - Informative hover states throughout the app
- **Keyboard Accessibility** - Full keyboard navigation support

---

## 📁 Project Structure

```
budget-calculator/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ItemsTable.tsx        # Enhanced data grid with interactions
│   │   │   ├── SpendingChart.tsx     # Pie chart with FontAwesome icons
│   │   │   ├── BalanceChart.tsx      # Bar chart visualization
│   │   │   └── UploadPage.tsx        # File upload with demo button
│   │   ├── contexts/
│   │   │   ├── DataContext.tsx       # Global data management
│   │   │   └── ThemeContext.tsx      # Enhanced theme system
│   │   ├── logic/
│   │   │   └── balanceCalculator.ts  # Core calculation engine
│   │   ├── utils/
│   │   │   ├── categorize.ts         # Expense categorization
│   │   │   ├── personConfig.ts       # Person-specific configurations
│   │   │   └── parseMoney.ts         # Currency parsing utilities
│   │   ├── pages/
│   │   │   ├── DashboardPage.tsx     # Main dashboard layout
│   │   │   └── UploadPage.tsx        # File upload interface
│   │   └── types.ts                  # TypeScript definitions
│   ├── public/
│   │   └── California_*.csv          # Demo data file
│   └── package.json
└── README.md
```

---

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Material-UI (MUI) v6** - Modern component library
- **Recharts** - Advanced charting library
- **FontAwesome** - Icon library for enhanced UI
- **D3-Scale** - Color scaling and data visualization
- **Papa Parse** - CSV parsing and processing
- **Vite** - Fast development and build tooling

### Key Libraries
- **@mui/x-data-grid** - Advanced data table with sorting/filtering
- **@fortawesome/react-fontawesome** - Icon components
- **react-router-dom** - Client-side routing
- **d3-scale** - Mathematical scaling functions

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation & Development

```bash
# Clone the repository
git clone <repository-url>
cd budget-calculator

# Install dependencies
cd frontend
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
# Build the application
npm run build

# Preview the build
npm run preview
```

---

## 📊 Data Format

The application expects CSV files with the following structure:

```csv
Item,Total Paid,Person,Pay by,Note,Paid by,Created time,Checkbox
"SD晚饭+27Fog harbor","$210","Carl,Betty","Zac","18号晚饭Drive though","","2024-01-01",""
"Car rental","$212","Ethan,Zac","Ethan","18-19 七座汉兰达","","2024-01-02",""
```

### Required Columns
- **Item** - Description of the expense
- **Total Paid** - Amount in currency format (e.g., "$123.45")
- **Person** - Comma-separated list of people splitting the cost
- **Pay by** - Person who paid for the expense
- **Note** - Optional notes about the expense

---

## 🎨 Theme System

The application features a comprehensive theme system with:

### Light Mode
- Clean white backgrounds
- High contrast text
- Optimized colors for readability
- Professional appearance

### Dark Mode  
- Deep dark backgrounds (#0a0a0a)
- Enhanced contrast ratios
- Eye-friendly color palette
- Modern dark UI aesthetics

### Theme Features
- **Instant switching** - No transition delays
- **Persistent preferences** - Remembers your choice
- **Component-aware** - All components adapt automatically
- **Accessibility compliant** - Meets WCAG guidelines

---

## 🔧 Advanced Features

### Color Scaling System
- **Intelligent capping** - Optimized at $300 for better color distribution
- **Dual-mode support** - Different palettes for light/dark themes
- **Performance optimized** - Cached color calculations
- **Visual feedback** - Clear indication of expense magnitude

### Interactive Elements
- **Double-click notes** - Access detailed expense information
- **Hover effects** - Visual feedback throughout the interface
- **Keyboard navigation** - Full accessibility support
- **Responsive design** - Works on all device sizes

### Data Processing
- **Smart categorization** - Automatic expense type detection
- **Balance tracking** - Real-time running balance calculations
- **Name normalization** - Consistent person name handling
- **Error handling** - Graceful handling of malformed data

---

## 🚀 Deployment

### Vercel Deployment (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel --prod
```

### Manual Deployment
```bash
# Build the application
npm run build

# Deploy the dist/ folder to your hosting provider
```

---

## 🧪 Testing

### Demo Data
The application includes a demo CSV file for testing:
- Click "Use Demo CSV File" on the upload page
- Instantly loads sample expense data
- Perfect for testing all features

### Browser Testing
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## 🔮 Future Enhancements

- **Multi-currency support** - Handle different currencies
- **Export functionality** - Export processed data
- **Advanced filtering** - Filter by person, category, date
- **Settlement suggestions** - Optimal payment recommendations
- **Mobile app** - Native mobile application
- **API integration** - Connect to expense tracking services

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

*Budget Calculator - Making expense tracking beautiful, intuitive, and effortless.*


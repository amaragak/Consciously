# Redux Setup for Fullpage Extension

This directory contains the Redux setup for managing application state in the fullpage extension with localStorage synchronization for cross-tab state management and performance optimization using selectors.

## Structure

```
store/
├── index.ts              # Main store configuration
├── hooks.ts              # Typed Redux hooks
├── ReduxProvider.tsx     # Redux provider component
├── slices/
│   └── pageSlice.ts      # Page state slice
├── selectors/
│   └── pageSelectors.ts  # Performance-optimized selectors
├── middleware/
│   ├── localStorageMiddleware.ts  # localStorage middleware (legacy)
│   └── localStorageSyncMiddleware.ts  # Auto-sync middleware
└── README.md             # This file
```

## Performance-Optimized Usage

### 1. Using Selectors for State (Recommended)

```typescript
import { useAppSelector } from '../store/hooks';
import { usePageActions } from '../hooks/usePageActions';
import { usePageStateWithStorage } from '../hooks/usePageStateWithStorage';
import { selectCurrentPage, selectShowWelcome } from '../store/selectors/pageSelectors';

const MyComponent = () => {
  // Initialize localStorage sync (only once per app)
  usePageStateWithStorage();
  
  // Get only the state you need - no unnecessary re-renders!
  const currentPage = useAppSelector(selectCurrentPage);
  const showWelcome = useAppSelector(selectShowWelcome);
  
  // Get actions
  const actions = usePageActions();

  return (
    <div>
      <p>Current page: {currentPage}</p>
      <button onClick={() => actions.setCurrentPage('timer')}>
        Go to Timer
      </button>
    </div>
  );
};
```

### 2. Available Selectors

**Individual Selectors** (for single values):
- `selectCurrentPage` - Current active page
- `selectShowWelcome` - Welcome screen visibility
- `selectActiveMenu` - Currently active menu
- `selectShowCalendar` - Calendar visibility
- `selectShowBreakLibrary` - Break library visibility
- `selectShowTimer` - Timer visibility
- `selectIsSettingsMinimized` - Settings panel state
- `selectWidgetPanelTitle` - Widget panel title

**Combined Selectors** (for multiple related values):
- `selectPageUIState` - All UI-related state
- `selectNavigationState` - Navigation-related state
- `selectAllPageState` - All page state (use sparingly)

### 3. Performance Benefits

- ✅ **Components only re-render when their specific state changes**
- ✅ **No unnecessary re-renders from unrelated state changes**
- ✅ **Memoized selectors for optimal performance**
- ✅ **Cross-tab synchronization still works**
- ✅ **Type-safe with full TypeScript support**

### 4. Cross-Tab Synchronization

The following state properties are automatically synchronized across tabs via localStorage:

- `activeMenu`
- `showWelcome`
- `showCalendar`
- `showBreakLibrary`
- `showTimer`
- `isSettingsMinimized`
- `widgetPanelTitle`

**Note**: `currentPage` is NOT synced across tabs as each tab should maintain its own page state.

### 5. Available Actions

```typescript
import { usePageActions } from '../hooks/usePageActions';

const MyComponent = () => {
  const actions = usePageActions();
  
  // All actions are available:
  actions.setCurrentPage(page: PageType)
  actions.setShowWelcome(show: boolean)
  actions.setActiveMenu(menu: string | null)
  actions.setShowCalendar(show: boolean)
  actions.setShowBreakLibrary(show: boolean)
  actions.setShowTimer(show: boolean)
  actions.setIsSettingsMinimized(minimized: boolean)
  actions.setWidgetPanelTitle(title: string)
  actions.resetPageState()
};
```

### 6. localStorage Integration

The system automatically:

1. **Loads initial state** from localStorage when the app starts
2. **Saves state changes** to localStorage via middleware
3. **Listens for storage events** from other tabs and updates local state
4. **Only syncs specific state keys** for optimal performance

### 7. Example Components

See `components/examples/PageStateExample.tsx` for complete examples showing:

- Individual selectors for single values
- Combined selectors for related values
- Performance-optimized component structure
- Cross-tab synchronization testing

### 8. Adding New Slices

To add a new slice:

1. Create a new file in `slices/` directory
2. Define the slice with `createSlice`
3. Export the reducer and actions
4. Add the reducer to the store in `index.ts`
5. Create selectors in `selectors/` directory

Example:

```typescript
// slices/userSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  name: string;
  preferences: any;
}

const initialState: UserState = {
  name: '',
  preferences: {},
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserName: (state, action: PayloadAction<string>) => {
      state.name = action.payload;
    },
  },
});

export const { setUserName } = userSlice.actions;
export default userSlice.reducer;
```

Then add to store and create selectors:

```typescript
// index.ts
import userReducer from './slices/userSlice';

export const store = configureStore({
  reducer: {
    page: pageReducer,
    user: userReducer,
  },
});

// selectors/userSelectors.ts
export const selectUserName = createSelector(
  [(state: RootState) => state.user],
  (user) => user.name
);
```

## Benefits

- **🚀 Optimal Performance** - Components only re-render when needed
- **🔄 Cross-tab synchronization** via localStorage
- **🛡️ Type-safe actions and state** with TypeScript
- **🐛 Easy debugging** with Redux DevTools
- **📦 Predictable state updates**
- **🧪 Easy to test and maintain**

## Testing Performance

1. Open the example component
2. Check browser console for re-render logs
3. Change different state values and observe which components re-render
4. Open multiple tabs to test cross-tab synchronization 
# ExclusiveCircle — React Native Static Screens
### Midnight Rose Design System · Phase 1 MVP

---

## 📦 Install Dependencies

```bash
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
```

> If using **Expo**:
> ```bash
> npx expo install react-native-screens react-native-safe-area-context
> ```

---

## 🗂 Files Delivered

```
ExclusiveCircle/
├── App.jsx                                   ← Entry point
│
├── src/
│   ├── theme/
│   │   └── index.js                          ← Midnight Rose colors, spacing, radius
│   │
│   ├── components/common/
│   │   └── index.js                          ← GradientButton, TabBar, FieldBox,
│   │                                            BackButton, IconButton, AvatarBox,
│   │                                            MonoText, SectionLabel, FakeStatusBar
│   │
│   ├── navigation/
│   │   └── RootNavigator.jsx                 ← Full nav: Auth flow + Tab + Stack
│   │
│   └── screens/
│       ├── auth/
│       │   ├── SplashScreen.jsx              ← Animated rings + loading bar
│       │   ├── OnboardingScreen.jsx          ← Social login (Google/FB/Phone)
│       │   ├── OTPVerifyScreen.jsx           ← Phone verify + OTP boxes
│       │   └── ProfileSetupScreen.jsx        ← Name/handle/bio/interest picker
│       │
│       ├── chats/
│       │   ├── ChatsListScreen.jsx           ← Chat list + FAB + search
│       │   └── GroupChatScreen.jsx           ← Chat + CaptureBubble + NewsPanel
│       │
│       ├── explore/
│       │   └── ExploreScreen.jsx             ← Distance + category filters + group grid
│       │
│       ├── profile/
│       │   └── ProfileScreen.jsx             ← Cover + AP card + groups + settings
│       │
│       ├── group/
│       │   ├── CreateGroupStep1.jsx          ← Group info + category + visibility
│       │   └── CreateGroupStep2.jsx          ← Quiz builder (Q cards + option picker)
│       │
│       └── quiz/
│           └── QuizScreen.jsx                ← 8Q MCQ gate with progress bar
```

---

## 🚀 How to Add to Your Existing Project

1. **Copy** the `src/` folder and `App.jsx` into your project root.
2. **Install** the dependencies above.
3. **Wrap your app** — in your existing `App.jsx` (or `index.js`), swap the root component to `<RootNavigator />`:
   ```jsx
   import RootNavigator from './src/navigation/RootNavigator';
   export default function App() {
     return <RootNavigator />;
   }
   ```
4. **SafeAreaProvider** — if not already in your app, wrap RootNavigator:
   ```jsx
   import { SafeAreaProvider } from 'react-native-safe-area-context';
   // ...
   <SafeAreaProvider><RootNavigator /></SafeAreaProvider>
   ```

---

## 🎨 Midnight Rose Token Reference

| Token | Value | Usage |
|---|---|---|
| `colors.bg` | `#110A10` | Screen backgrounds |
| `colors.bg3` | `#200D18` | Cards, inputs, surface |
| `colors.rose` | `#D4537E` | Primary accent, CTAs, active states |
| `colors.rose2` | `#ED93B1` | Hover / light accent |
| `colors.roseDim` | `rgba(212,83,126,0.12)` | Tinted chip / badge backgrounds |
| `colors.white` | `#F9EEF3` | Primary text |
| `colors.muted` | `#8A6070` | Secondary text |
| `colors.border` | `rgba(212,83,126,0.12)` | Default borders |
| `colors.border2` | `rgba(212,83,126,0.25)` | Focused borders |

---

## 📱 Screens Covered (12 total)

| # | Screen | File |
|---|---|---|
| 1 | Splash | `auth/SplashScreen.jsx` |
| 2 | Onboarding (Social Login) | `auth/OnboardingScreen.jsx` |
| 3 | OTP Verify | `auth/OTPVerifyScreen.jsx` |
| 4 | Profile Setup | `auth/ProfileSetupScreen.jsx` |
| 5 | Chat List | `chats/ChatsListScreen.jsx` |
| 6 | Group Chat (+ Capture bubble + News) | `chats/GroupChatScreen.jsx` |
| 7 | Explore (category + distance grid) | `explore/ExploreScreen.jsx` |
| 8 | Profile | `profile/ProfileScreen.jsx` |
| 9 | Create Group Step 1 | `group/CreateGroupStep1.jsx` |
| 10 | Create Group Step 2 (Quiz Builder) | `group/CreateGroupStep2.jsx` |
| 11 | Quiz Gate (taker view) | `quiz/QuizScreen.jsx` |

---

## ➡️ Next Steps (when you're ready)

- Replace `FakeStatusBar` with `react-native-safe-area-context`'s `SafeAreaView`
- Add `expo-linear-gradient` (or `react-native-linear-gradient`) to make the rose gradient button authentic
- Load `Cormorant Garamond` + `Inter` + `Space Mono` via `expo-font` or `@expo-google-fonts`
- Wire real state management (Zustand recommended) using the slice structure from the scaffold doc

---

*ExclusiveCircle · Midnight Rose · Phase 1 Static Screens*

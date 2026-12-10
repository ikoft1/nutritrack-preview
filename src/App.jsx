import { Routes, Route, Link } from 'react-router-dom'
import HomeScreen from './screens/HomeScreen'
import FoodDetail from './screens/FoodDetail'
import ProfileSettings from './screens/ProfileSettings'

const SCREENS = [
  { path: '/home', label: '🏠 Home', component: HomeScreen },
  { path: '/food-detail', label: '➕ Add Food (FoodDetail)', component: FoodDetail },
  { path: '/profile', label: '👤 Profile & Settings', component: ProfileSettings },
]

function Index() {
  return (
    <div style={styles.index}>
      <h1 style={styles.title}>goNutriTrack — Preview</h1>
      <p style={styles.subtitle}>React pilots σε production tokens. Κάθε σελίδα = ένα mockup σε κώδικα.</p>
      <ul style={styles.list}>
        {SCREENS.map(s => (
          <li key={s.path} style={styles.item}>
            <Link to={s.path} style={styles.link}>{s.label}</Link>
          </li>
        ))}
      </ul>
      <p style={styles.hint}>
        💡 Άνοιξε σε smartphone (ή Chrome DevTools → iPhone 14 Pro) για πραγματική εικόνα.
      </p>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      {SCREENS.map(s => (
        <Route key={s.path} path={s.path} element={<s.component />} />
      ))}
    </Routes>
  )
}

const styles = {
  index: {
    maxWidth: 560, margin: '0 auto', padding: '40px 24px',
    fontFamily: 'inherit',
  },
  title: { margin: 0, fontSize: 28, fontWeight: 800, color: 'var(--text)' },
  subtitle: { marginTop: 8, fontSize: 15, color: 'var(--muted)', lineHeight: 1.5 },
  list: { listStyle: 'none', padding: 0, margin: '28px 0 0', display: 'flex', flexDirection: 'column', gap: 10 },
  item: {},
  link: {
    display: 'block',
    padding: '16px 18px',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
    color: 'var(--text)',
    textDecoration: 'none',
    fontSize: 16,
    fontWeight: 700,
  },
  hint: {
    marginTop: 32, padding: '12px 14px', fontSize: 13, color: 'var(--muted)',
    background: 'var(--green-light)', borderRadius: 10, lineHeight: 1.5,
  },
}

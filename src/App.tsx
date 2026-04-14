export default function App() {
  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100dvh',
        padding: '2rem',
        textAlign: 'center',
      }}
    >
      <h1 style={{ margin: 0, fontSize: '1.75rem' }}>Doomsday Drill</h1>
      <p style={{ color: 'var(--muted)', marginTop: '0.5rem' }}>
        Scaffold ready. Game starts next session.
      </p>
    </main>
  )
}

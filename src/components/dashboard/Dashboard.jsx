import MorningBriefing from './MorningBriefing.jsx'
import TodayFocus from './TodayFocus.jsx'
import ProjectPulse from './ProjectPulse.jsx'

export default function Dashboard() {
  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
        <div>
          <MorningBriefing />
          <TodayFocus />
        </div>
        <div>
          <ProjectPulse />
        </div>
      </div>
    </div>
  )
}

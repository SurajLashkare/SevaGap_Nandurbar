
import { useEffect, useState } from 'react'
import {
  Activity,
  BookOpen,
  Building2,
  Droplets,
  GraduationCap,
  HeartPulse,
  Home,
  Map,
  MapPin,
  RefreshCw,
  Route,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Menu,
  X,
  Wifi,
  Zap,
  Library,
  Accessibility,
  Trees,
  GlassWater,
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

import HealthcarePage from './HealthcarePage.jsx'
import WaterPage from './WaterPage.jsx'
import SanitationPage from './SanitationPage.jsx'
import TransportationPage from './TransportationPage.jsx'
import './App.css'

const API = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

const modules = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'healthcare', label: 'Healthcare', icon: HeartPulse },
  { id: 'water', label: 'Drinking Water', icon: Droplets },
  { id: 'sanitation', label: 'Sanitation', icon: ShieldCheck },
  { id: 'transportation', label: 'Transportation', icon: Route },
]

const infrastructure = [
  {
    key: 'electricity_available_pct',
    gap: 'electricity_gap_pct',
    gapCount: 'electricity_gap_count',
    label: 'Electricity',
    icon: Zap,
  },
  {
    key: 'all_weather_road_pct',
    gap: 'road_gap_pct',
    gapCount: 'road_gap_count',
    label: 'All-weather roads',
    icon: Route,
  },
  {
    key: 'ramps_available_pct',
    gap: 'ramps_gap_pct',
    gapCount: 'ramps_gap_count',
    label: 'Ramps',
    icon: Accessibility,
  },
  {
    key: 'library_available_pct',
    gap: 'library_gap_pct',
    gapCount: 'library_gap_count',
    label: 'Libraries',
    icon: Library,
  },
  {
    key: 'playground_available_pct',
    gap: 'playground_gap_pct',
    gapCount: 'playground_gap_count',
    label: 'Playgrounds',
    icon: Trees,
  },
  {
    key: 'internet_available_pct',
    gap: 'internet_gap_pct',
    gapCount: 'internet_gap_count',
    label: 'Internet',
    icon: Wifi,
  },
  {
    key: 'packaged_water_available_pct',
    gap: 'packaged_water_gap_pct',
    gapCount: 'packaged_water_gap_count',
    label: 'Packaged water',
    icon: GlassWater,
  },
]

function formatNumber(value) {
  const number = Number(value)
  return Number.isFinite(number)
    ? number.toLocaleString('en-IN')
    : '0'
}

function formatPercentage(value) {
  const number = Number(value)
  return Number.isFinite(number) ? `${number.toFixed(2)}%` : '—'
}

function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>
        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-subtitle">{subtitle}</div>
    </div>
  )
}

function SectionHeading({ title, description }) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  )
}

function ProgressRow({ label, value, color = 'green' }) {
  const number = Number(value)
  const percentage = Number.isFinite(number)
    ? Math.max(0, Math.min(100, number))
    : 0

  return (
    <div className="progress-row">
      <div className="progress-label">
        <span>{label}</span>
        <strong>{percentage.toFixed(2)}%</strong>
      </div>
      <div className="progress-track">
        <div
          className={`progress-fill ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function Overview({ data }) {
  const dashboard = data.dashboard
  const education = data.education
  const healthcare = data.healthcare
  const water = data.water
  const sanitation = data.sanitation
  const transport = data.transportation

  if (!dashboard || !education || !healthcare || !water || !sanitation || !transport) {
    return <div className="loading-card">Dashboard data is not available.</div>
  }

  const stats = [
    {
      title: 'Total Talukas',
      value: formatNumber(dashboard.geographical_overview.total_talukas),
      subtitle: 'Across Nandurbar district',
      icon: MapPin,
    },
    {
      title: 'Total Villages',
      value: formatNumber(dashboard.geographical_overview.total_villages),
      subtitle: 'District village coverage',
      icon: Building2,
    },
    {
      title: 'Educational Institutions',
      value: formatNumber(dashboard.education.total_schools),
      subtitle: 'Schools recorded',
      icon: GraduationCap,
    },
    {
      title: 'Healthcare Facilities',
      value: formatNumber(healthcare.total_facilities),
      subtitle: 'Facilities in dataset',
      icon: HeartPulse,
    },
  ]

  return (
    <>
      <section className="welcome-panel">
        <div>
          <span className="eyebrow">DISTRICT SERVICE ACCESSIBILITY</span>
          <h2>Understanding service gaps.<br />Supporting better decisions.</h2>
          <p>
            An integrated data-driven view of education, healthcare,
            drinking water, sanitation and transportation in Nandurbar.
          </p>
        </div>
        <div className="welcome-symbol">
          <Map size={64} strokeWidth={1.2} />
          <span>NANDURBAR</span>
        </div>
      </section>

      <SectionHeading
        title="District at a glance"
        description="Key geographical and public-service indicators"
      />

      <div className="stats-grid">
        {stats.map((item) => <StatCard key={item.title} {...item} />)}
      </div>

      <div className="content-grid">
        <section className="panel">
          <SectionHeading
            title="Drinking water access"
            description="Household tap connection coverage"
          />
          <div className="big-percentage">
            {formatPercentage(water.household_tap_connection_coverage_pct)}
          </div>
          <ProgressRow
            label="Household tap connection coverage"
            value={water.household_tap_connection_coverage_pct}
          />
          <div className="mini-stats">
            <div>
              <strong>{formatNumber(water.total_households)}</strong>
              <span>Total households</span>
            </div>
            <div>
              <strong>{formatNumber(water.total_tap_connections)}</strong>
              <span>Tap connections</span>
            </div>
            <div>
              <strong>{formatNumber(water.total_habitations)}</strong>
              <span>Habitations</span>
            </div>
          </div>
        </section>

        <section className="panel">
          <SectionHeading
            title="Sanitation coverage"
            description="Reported household coverage by phase"
          />
          <ProgressRow label="Phase I" value={sanitation.phase_1.coverage_percentage} />
          <ProgressRow label="Phase II" value={sanitation.phase_2.coverage_percentage} />
          <div className="mini-stats">
            <div>
              <strong>{formatNumber(sanitation.phase_1.total_households)}</strong>
              <span>Phase I households</span>
            </div>
            <div>
              <strong>{formatNumber(sanitation.phase_2.total_households)}</strong>
              <span>Phase II households</span>
            </div>
          </div>
          <p className="data-note">
            Coverage percentages reflect the reported dataset.
          </p>
        </section>
      </div>

      <SectionHeading
        title="Data quality and accessibility gaps"
        description="Important limitations identified in the available records"
      />

      <div className="insight-grid">
        <div className="insight-card warning">
          <AlertTriangle size={22} />
          <div>
            <strong>{formatNumber(education.villages_without_matched_school_records)}</strong>
            <span>Villages without matched school records</span>
          </div>
        </div>
        <div className="insight-card warning">
          <MapPin size={22} />
          <div>
            <strong>{formatNumber(healthcare.coordinate_information.facilities_without_coordinates)}</strong>
            <span>Healthcare facilities without coordinates</span>
          </div>
        </div>
        <div className="insight-card success">
          <CheckCircle2 size={22} />
          <div>
            <strong>{formatNumber(education.villages_with_matched_school_records)}</strong>
            <span>Villages with matched school records</span>
          </div>
        </div>
      </div>

      <section className="panel transport-panel">
        <SectionHeading
          title="Transportation network"
          description="Road infrastructure recorded for Nandurbar district"
        />
        <div className="transport-summary">
          <div>
            <Route size={23} />
            <strong>{formatNumber(transport.total_road_length_km)} km</strong>
            <span>Total road network length</span>
          </div>
          <div>
            <Activity size={23} />
            <strong>{formatNumber(transport.total_road_segments)}</strong>
            <span>Road segments</span>
          </div>
          <div>
            <Map size={23} />
            <strong>{formatNumber(transport.road_categories)}</strong>
            <span>Road categories</span>
          </div>
        </div>
      </section>
    </>
  )
}

function EducationPage({ summary, talukas }) {
  const [selectedIndicator, setSelectedIndicator] = useState('internet_available_pct')

  if (!Array.isArray(talukas) || talukas.length === 0) {
    return (
      <>
        <SectionHeading
          title="Education"
          description="School infrastructure and accessibility across Nandurbar district"
        />
        <div className="loading-card">Education taluka data is not available.</div>
      </>
    )
  }

  const selected = infrastructure.find(
    item => item.key === selectedIndicator
  ) || infrastructure[0]

  const chartData = talukas.map(item => ({
    taluka: item.taluka_name,
    available: Number(item[selected.key]) || 0,
    gap: Number(item[selected.gap]) || 0,
  }))

  const totalSchools = talukas.reduce(
    (sum, item) => sum + (Number(item.total_schools_facility) || 0),
    0
  )

  const averageInternet = talukas.reduce(
    (sum, item) => sum + (Number(item.internet_available_pct) || 0),
    0
  ) / talukas.length

  const highestInternet = [...talukas].sort(
    (a, b) => Number(b.internet_available_pct) - Number(a.internet_available_pct)
  )[0]

  const lowestInternet = [...talukas].sort(
    (a, b) => Number(a.internet_available_pct) - Number(b.internet_available_pct)
  )[0]

  const highestGap = [...talukas].sort(
    (a, b) => Number(b[selected.gap]) - Number(a[selected.gap])
  )[0]

  return (
    <>
      <section className="welcome-panel">
        <div>
          <span className="eyebrow">EDUCATION INFRASTRUCTURE ANALYSIS</span>
          <h2>Understanding school infrastructure across six talukas.</h2>
          <p>
            Compare essential facilities, identify infrastructure gaps
            and examine differences between talukas in Nandurbar district.
          </p>
        </div>
        <div className="welcome-symbol">
          <GraduationCap size={64} strokeWidth={1.2} />
          <span>EDUCATION</span>
        </div>
      </section>

      <SectionHeading
        title="Education at a glance"
        description="School records and village matching information from the backend"
      />

      <div className="stats-grid">
        <StatCard
          title="Total schools"
          value={formatNumber(summary?.total_schools ?? totalSchools)}
          subtitle="Schools in education dataset"
          icon={BookOpen}
        />
        <StatCard
          title="Talukas covered"
          value={formatNumber(summary?.total_talukas ?? talukas.length)}
          subtitle="Across Nandurbar district"
          icon={MapPin}
        />
        <StatCard
          title="Matched villages"
          value={formatNumber(summary?.villages_with_matched_school_records)}
          subtitle="Villages with matched school records"
          icon={CheckCircle2}
        />
        <StatCard
          title="Unmatched villages"
          value={formatNumber(summary?.villages_without_matched_school_records)}
          subtitle="Require record matching review"
          icon={AlertTriangle}
        />
      </div>

      <SectionHeading
        title="Infrastructure availability comparison"
        description="Select an indicator to compare reported availability and gaps across talukas"
      />

      <section className="panel">
        <div className="education-filter">
          <label htmlFor="education-indicator">Select infrastructure indicator</label>
          <select
            id="education-indicator"
            value={selectedIndicator}
            onChange={(event) => setSelectedIndicator(event.target.value)}
          >
            {infrastructure.map(item => (
              <option key={item.key} value={item.key}>{item.label}</option>
            ))}
          </select>
        </div>

        <div className="chart-heading">
          <h3>{selected.label} availability by taluka</h3>
          <p>Percentage of schools reporting availability in each taluka</p>
        </div>

        <div style={{ width: '100%', height: 340 }}>
          <ResponsiveContainer>
            <BarChart
              data={chartData}
              margin={{ top: 15, right: 20, left: 0, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="taluka" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />
              <Legend />
              <Bar
                dataKey="available"
                name="Available"
                fill="#388653"
                radius={[5, 5, 0, 0]}
              />
              <Bar
                dataKey="gap"
                name="Infrastructure gap"
                fill="#d99a4b"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <SectionHeading
        title="Taluka-wise infrastructure details"
        description="Detailed availability and gap percentages reported for each taluka"
      />

      <section className="panel education-table-panel">
        <div className="table-scroll">
          <table className="education-table">
            <thead>
              <tr>
                <th>Taluka</th>
                <th>Schools</th>
                <th>Electricity</th>
                <th>Roads</th>
                <th>Ramps</th>
                <th>Libraries</th>
                <th>Playgrounds</th>
                <th>Internet</th>
                <th>Packaged water</th>
              </tr>
            </thead>
            <tbody>
              {talukas.map(item => (
                <tr key={item.taluka_name}>
                  <td><strong>{item.taluka_name}</strong></td>
                  <td>{formatNumber(item.total_schools_facility)}</td>
                  <td>{formatPercentage(item.electricity_available_pct)}</td>
                  <td>{formatPercentage(item.all_weather_road_pct)}</td>
                  <td>{formatPercentage(item.ramps_available_pct)}</td>
                  <td>{formatPercentage(item.library_available_pct)}</td>
                  <td>{formatPercentage(item.playground_available_pct)}</td>
                  <td>{formatPercentage(item.internet_available_pct)}</td>
                  <td>{formatPercentage(item.packaged_water_available_pct)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td><strong>Total schools</strong></td>
                <td><strong>{formatNumber(totalSchools)}</strong></td>
                <td colSpan="7">Percentages are taluka-specific, not district totals.</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <SectionHeading
        title="Infrastructure gap analysis"
        description="Reported school infrastructure gaps across the district"
      />

      <div className="content-grid">
        <section className="panel">
          <h3>District-wide gap indicators</h3>
          <p className="data-note">
            These figures are calculated by adding the reported gap counts
            for the six talukas.
          </p>

          {infrastructure.map(item => {
            const gapCount = talukas.reduce(
              (sum, row) => sum + (Number(row[item.gapCount]) || 0),
              0
            )

            const total = totalSchools || 1
            const percentage = (gapCount / total) * 100

            return (
              <div className="progress-row" key={item.key}>
                <div className="progress-label">
                  <span>{item.label} gap</span>
                  <strong>
                    {formatNumber(gapCount)} schools ({percentage.toFixed(2)}%)
                  </strong>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(100, percentage)}%`,
                      background: '#d99a4b',
                    }}
                  />
                </div>
              </div>
            )
          })}
        </section>

        <section className="panel">
          <h3>Key observations</h3>

          <div className="education-observation">
            <span>Highest internet availability</span>
            <strong>{highestInternet.taluka_name}</strong>
            <p>{formatPercentage(highestInternet.internet_available_pct)} of schools</p>
          </div>

          <div className="education-observation">
            <span>Lowest internet availability</span>
            <strong>{lowestInternet.taluka_name}</strong>
            <p>{formatPercentage(lowestInternet.internet_available_pct)} of schools</p>
          </div>

          <div className="education-observation">
            <span>Average internet availability across talukas</span>
            <strong>{averageInternet.toFixed(2)}%</strong>
            <p>Simple average of the six taluka percentages</p>
          </div>

          <div className="education-observation">
            <span>Largest {selected.label.toLowerCase()} gap</span>
            <strong>{highestGap.taluka_name}</strong>
            <p>{formatPercentage(highestGap[selected.gap])} gap</p>
          </div>
        </section>
      </div>

      <p className="data-note">
        Data source: SevaGap Education API. Availability percentages are based
        on the reported school facility records. A reported gap should not
        automatically be interpreted as proof that a facility is absent
        without considering the source dataset's definitions.
      </p>
    </>
  )
}

function App() {
  const [data, setData] = useState({})
  const [educationTalukas, setEducationTalukas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeModule, setActiveModule] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)

  async function loadDashboard() {
    setLoading(true)
    setError('')

    const endpoints = {
      dashboard: '/api/dashboard/summary',
      education: '/api/education/summary',
      healthcare: '/api/healthcare/summary',
      water: '/api/water/summary',
      sanitation: '/api/sanitation/summary',
      transportation: '/api/transportation/summary',
    }

    try {
      const results = await Promise.all(
        Object.entries(endpoints).map(async ([key, path]) => {
          const response = await fetch(`${API}${path}`)

          if (!response.ok) {
            throw new Error(`${path} returned HTTP ${response.status}`)
          }

          return [key, await response.json()]
        })
      )

      const talukaResponse = await fetch(`${API}/api/education/talukas`)

      if (!talukaResponse.ok) {
        throw new Error(
          `/api/education/talukas returned HTTP ${talukaResponse.status}`
        )
      }

      const talukaResult = await talukaResponse.json()

      if (!Array.isArray(talukaResult.data)) {
        throw new Error(
          'Education taluka API did not return the expected data array.'
        )
      }

      setData(Object.fromEntries(results))
      setEducationTalukas(talukaResult.data)
      setLastUpdated(new Date())
    } catch (err) {
      setError(
        `Unable to load dashboard data. ${err.message}. Make sure the FastAPI backend is running at ${API}.`
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const activeLabel = modules.find(
    item => item.id === activeModule
  )?.label

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <Activity size={25} />
          </div>

          <div>
            <h1>SevaGap</h1>
            <span>PUBLIC SERVICE ANALYTICS</span>
          </div>

          <button
            className="close-menu"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          {modules.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${activeModule === id ? 'active' : ''}`}
              onClick={() => {
                setActiveModule(id)
                setSidebarOpen(false)
              }}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="district-badge">
            <MapPin size={17} />
            Nandurbar, Maharashtra
          </div>

          <p>District-level public service accessibility analysis</p>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <div className="breadcrumb">
                SevaGap <span>/</span> {activeLabel}
              </div>

              <div className="page-location">
                Nandurbar District, Maharashtra
              </div>
            </div>
          </div>

          <div className="topbar-actions">
            <div className={`connection-status ${error ? 'disconnected' : ''}`}>
              <span className="status-dot" />
              {error
                ? 'API unavailable'
                : loading
                  ? 'Connecting...'
                  : 'API connected'}
            </div>

            <button
              className="refresh-button"
              onClick={loadDashboard}
              disabled={loading}
              title="Refresh data"
            >
              <RefreshCw
                size={17}
                className={loading ? 'spin' : ''}
              />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <div className="page-content">
          {loading && (
            <div className="loading-card">
              <RefreshCw className="spin" size={24} />
              <span>Loading district data from the SevaGap API...</span>
            </div>
          )}

          {error && (
            <div className="error-card">
              <AlertTriangle size={22} />

              <div>
                <strong>Connection error</strong>
                <p>{error}</p>
              </div>

              <button onClick={loadDashboard}>
                Try again
              </button>
            </div>
          )}

          {!loading && !error && (
            <>
              {activeModule === 'overview' ? (
                <Overview data={data} />
              ) : activeModule === 'education' ? (
                <EducationPage
                  summary={data.education}
                  talukas={educationTalukas}
                />
              ) : activeModule === 'healthcare' ? (
                <HealthcarePage />
              ) : activeModule === 'water' ? (
                <WaterPage />
              ) : activeModule === 'sanitation' ? (
                <SanitationPage />
              ) : activeModule === 'transportation' ? (
                <TransportationPage />
              ) : null}

              <div className="footer-note">
                <span>SevaGap · Nandurbar District</span>

                <span>
                  Data loaded from local FastAPI backend
                  {lastUpdated
                    ? ` · Updated ${lastUpdated.toLocaleTimeString()}`
                    : ''}
                </span>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default App

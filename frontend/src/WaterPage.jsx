
import { useEffect, useMemo, useState } from 'react'
import {
  Droplets,
  Home,
  MapPin,
  Users,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  TrendingUp,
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

import './WaterPage.css'

const API = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

function formatNumber(value) {
  const number = Number(value)

  return Number.isFinite(number)
    ? number.toLocaleString('en-IN')
    : '—'
}

function formatPercentage(value) {
  const number = Number(value)

  return Number.isFinite(number)
    ? `${number.toFixed(2)}%`
    : '—'
}

function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="water-stat-card">
      <div className="water-stat-top">
        <span>{title}</span>
        <div className="water-stat-icon">
          <Icon size={21} />
        </div>
      </div>

      <div className="water-stat-value">{value}</div>
      <div className="water-stat-subtitle">{subtitle}</div>
    </div>
  )
}

function SectionHeading({ title, description }) {
  return (
    <div className="water-section-heading">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  )
}

function WaterPage() {
  const [summary, setSummary] = useState(null)
  const [distribution, setDistribution] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadWaterData() {
    setLoading(true)
    setError('')

    try {
      const [summaryResponse, distributionResponse] =
        await Promise.all([
          fetch(`${API}/api/water/summary`),
          fetch(`${API}/api/water/coverage-distribution`),
        ])

      if (!summaryResponse.ok) {
        throw new Error(
          `Water summary API returned HTTP ${summaryResponse.status}`
        )
      }

      if (!distributionResponse.ok) {
        throw new Error(
          `Coverage distribution API returned HTTP ${distributionResponse.status}`
        )
      }

      const summaryData = await summaryResponse.json()
      const distributionData = await distributionResponse.json()

      if (!Array.isArray(distributionData.data)) {
        throw new Error(
          'Coverage distribution API did not return the expected data array.'
        )
      }

      setSummary(summaryData)
      setDistribution(distributionData.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWaterData()
  }, [])

  const totals = useMemo(() => {
    return distribution.reduce(
      (result, item) => ({
        habitations: result.habitations + (Number(item.habitations) || 0),
        households: result.households + (Number(item.households) || 0),
        connections: result.connections + (Number(item.tap_connections) || 0),
      }),
      {
        habitations: 0,
        households: 0,
        connections: 0,
      }
    )
  }, [distribution])

  const chartData = useMemo(() => {
    return distribution.map(item => ({
      category: item.coverage_category,
      habitations: Number(item.habitations) || 0,
      households: Number(item.households) || 0,
      connections: Number(item.tap_connections) || 0,
    }))
  }, [distribution])

  if (loading) {
    return (
      <div className="water-state-card">
        <RefreshCw className="water-spin" size={25} />
        <span>Loading drinking water data...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="water-error-card">
        <AlertTriangle size={24} />

        <div>
          <strong>Unable to load drinking water data</strong>
          <p>{error}</p>
          <p>Check whether the FastAPI backend is running.</p>
        </div>

        <button onClick={loadWaterData}>
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="water-state-card">
        Water summary is not available.
      </div>
    )
  }

  const coverage = Number(
    summary.household_tap_connection_coverage_pct
  ) || 0

  return (
    <div className="water-page">

      <section className="water-welcome-panel">
        <div>
          <span className="water-eyebrow">
            DRINKING WATER ACCESSIBILITY ANALYSIS
          </span>

          <h2>
            Understanding household tap water coverage across Nandurbar.
          </h2>

          <p>
            Explore habitation-level coverage categories, household tap
            connections and reported drinking water access gaps.
          </p>
        </div>

        <div className="water-welcome-symbol">
          <Droplets size={65} strokeWidth={1.3} />
          <span>DRINKING WATER</span>
        </div>
      </section>

      <div className="water-page-heading">
        <SectionHeading
          title="District water overview"
          description="Key drinking water indicators reported for Nandurbar district"
        />

        <button
          className="water-refresh-button"
          onClick={loadWaterData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh data
        </button>
      </div>

      <div className="water-stats-grid">
        <StatCard
          title="Total habitations"
          value={formatNumber(summary.total_habitations)}
          subtitle="Recorded in the district dataset"
          icon={MapPin}
        />

        <StatCard
          title="Total households"
          value={formatNumber(summary.total_households)}
          subtitle="Households covered by the dataset"
          icon={Home}
        />

        <StatCard
          title="Tap connections"
          value={formatNumber(summary.total_tap_connections)}
          subtitle="Reported household tap connections"
          icon={Droplets}
        />

        <StatCard
          title="Household coverage"
          value={formatPercentage(coverage)}
          subtitle="Tap connections as reported by the API"
          icon={TrendingUp}
        />
      </div>

      <SectionHeading
        title="Household tap connection coverage"
        description="District-level reported household coverage"
      />

      <section className="water-panel">
        <div className="water-coverage-header">
          <div>
            <span className="water-muted-label">
              HOUSEHOLD COVERAGE
            </span>

            <div className="water-coverage-number">
              {formatPercentage(coverage)}
            </div>
          </div>

          <div className="water-coverage-icon">
            <GlassWater size={34} />
          </div>
        </div>

        <div className="water-progress-track">
          <div
            className="water-progress-fill"
            style={{
              width: `${Math.max(0, Math.min(100, coverage))}%`,
            }}
          />
        </div>

        <div className="water-coverage-details">
          <div>
            <strong>{formatNumber(summary.total_tap_connections)}</strong>
            <span>Reported tap connections</span>
          </div>

          <div>
            <strong>
              {formatNumber(
                Math.max(
                  0,
                  Number(summary.total_households) -
                  Number(summary.total_tap_connections)
                )
              )}
            </strong>
            <span>Households without a reported connection</span>
          </div>
        </div>

        <p className="water-data-note">
          The second figure is calculated as total households minus
          reported tap connections. It represents the difference in
          the dataset, not independently verified household status.
        </p>
      </section>

      <SectionHeading
        title="Coverage category distribution"
        description="Number of habitations in each reported coverage category"
      />

      <section className="water-panel">
        <div className="water-chart-heading">
          <h3>Habitations by coverage category</h3>
          <p>
            Distribution of the 2,999 categorized habitations
          </p>
        </div>

        <div className="water-chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 15,
                right: 15,
                left: 5,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="category"
                tick={{ fontSize: 12 }}
              />

              <YAxis
                tick={{ fontSize: 12 }}
              />

              <Tooltip
                formatter={(value) => formatNumber(value)}
              />

              <Legend />

              <Bar
                dataKey="habitations"
                name="Habitations"
                fill="#39865b"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <SectionHeading
        title="Detailed coverage distribution"
        description="Habitation, household and tap connection figures for each category"
      />

      <section className="water-panel water-table-panel">
        <div className="water-table-scroll">
          <table className="water-table">
            <thead>
              <tr>
                <th>Coverage category</th>
                <th>Habitations</th>
                <th>Households</th>
                <th>Tap connections</th>
              </tr>
            </thead>

            <tbody>
              {distribution.map(item => (
                <tr key={item.coverage_category}>
                  <td>
                    <strong>{item.coverage_category}</strong>
                  </td>

                  <td>{formatNumber(item.habitations)}</td>
                  <td>{formatNumber(item.households)}</td>
                  <td>{formatNumber(item.tap_connections)}</td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr>
                <td><strong>Total categorized</strong></td>
                <td><strong>{formatNumber(totals.habitations)}</strong></td>
                <td><strong>{formatNumber(totals.households)}</strong></td>
                <td><strong>{formatNumber(totals.connections)}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <SectionHeading
        title="Data quality and observations"
        description="Important points to consider when interpreting the water records"
      />

      <div className="water-insight-grid">
        <div className="water-insight-card warning">
          <AlertTriangle size={23} />

          <div>
            <strong>
              {formatNumber(summary.non_pws_habitations)}
            </strong>
            <span>Non-PWS habitations</span>
          </div>
        </div>

        <div className="water-insight-card warning">
          <AlertTriangle size={23} />

          <div>
            <strong>
              {formatNumber(
                summary.habitations_not_in_coverage_categories
              )}
            </strong>
            <span>Habitations outside coverage categories</span>
          </div>
        </div>

        <div className="water-insight-card success">
          <CheckCircle2 size={23} />

          <div>
            <strong>
              {formatNumber(summary.categorized_habitations)}
            </strong>
            <span>Categorized habitations</span>
          </div>
        </div>

        <div className="water-insight-card">
          <Users size={23} />

          <div>
            <strong>
              {formatNumber(distribution.length)}
            </strong>
            <span>Reported coverage categories</span>
          </div>
        </div>
      </div>

      <section className="water-panel water-observation-panel">
        <h3>Key observations</h3>

        <div className="water-observation">
          <span>Habitations in the 0% category</span>
          <strong>
            {formatNumber(
              distribution.find(
                item => item.coverage_category === '0%'
              )?.habitations
            )}
          </strong>
          <p>
            These habitations are classified in the reported 0% category.
          </p>
        </div>

        <div className="water-observation">
          <span>Habitations in the 100% category</span>
          <strong>
            {formatNumber(
              distribution.find(
                item => item.coverage_category === '100%'
              )?.habitations
            )}
          </strong>
          <p>
            These habitations are classified in the reported 100% category.
          </p>
        </div>

        <div className="water-observation">
          <span>Household tap connection coverage</span>
          <strong>{formatPercentage(coverage)}</strong>
          <p>
            District-level percentage returned by the Water Summary API.
          </p>
        </div>
      </section>

      <p className="water-footer-note">
        Data source: SevaGap Water API. Coverage categories represent
        the source dataset's reported classification. Household
        coverage and habitation coverage are different indicators.
        The 10 non-PWS habitations are reported separately from the
        2,999 categorized habitations.
      </p>

    </div>
  )
}

export default WaterPage

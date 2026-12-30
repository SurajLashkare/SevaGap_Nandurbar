
import { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  RefreshCw,
  Droplets,
  Home,
  CheckCircle2,
  Users,
  Building2,
  ShieldCheck
} from 'lucide-react';
import './SanitationPage.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const numberFormat = (value) =>
  Number(value || 0).toLocaleString('en-IN');

function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="san-stat-card">
      <div className="san-stat-top">
        <span>{title}</span>
        <div className="san-stat-icon">
          <Icon size={21} />
        </div>
      </div>
      <div className="san-stat-value">{value}</div>
      <div className="san-stat-subtitle">{subtitle}</div>
    </div>
  );
}

function CoverageBar({ title, covered, total }) {
  const percentage =
    total > 0 ? (covered / total) * 100 : 0;

  return (
    <div className="san-coverage-item">
      <div className="san-coverage-heading">
        <strong>{title}</strong>
        <span>{percentage.toFixed(1)}%</span>
      </div>

      <div className="san-progress-track">
        <div
          className="san-progress-fill"
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>

      <div className="san-coverage-details">
        <span>Covered: {numberFormat(covered)}</span>
        <span>Total: {numberFormat(total)}</span>
      </div>
    </div>
  );
}

export default function SanitationPage() {
  const [summary, setSummary] = useState(null);
  const [talukaData, setTalukaData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [summaryResponse, talukaResponse] =
        await Promise.all([
          fetch(`${API_BASE}/api/sanitation/summary`),
          fetch(`${API_BASE}/api/sanitation/talukas`)
        ]);

      if (!summaryResponse.ok || !talukaResponse.ok) {
        throw new Error('Unable to fetch sanitation data from the API.');
      }

      const summaryJson = await summaryResponse.json();
      const talukaJson = await talukaResponse.json();

      setSummary(summaryJson);
      setTalukaData(
        Array.isArray(talukaJson.data) ? talukaJson.data : []
      );
    } catch (err) {
      setError(
        err.message ||
        'Something went wrong while loading sanitation data.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const chartData = useMemo(() => {
    return talukaData.map((item) => ({
      taluka: item.Block_Name,
      'Phase I': Number(item.Total_Coverage_Phase_I || 0),
      'Phase II': Number(item.IHHL_Reported_Phase_II || 0)
    }));
  }, [talukaData]);

  const totals = useMemo(() => {
    return talukaData.reduce(
      (result, item) => ({
        phase1Households:
          result.phase1Households +
          Number(item.Total_Households_Phase_I || 0),
        phase1Covered:
          result.phase1Covered +
          Number(item.Total_Coverage_Phase_I || 0),
        phase2Households:
          result.phase2Households +
          Number(item.Total_Households_Phase_II || 0),
        phase2IHHL:
          result.phase2IHHL +
          Number(item.IHHL_Reported_Phase_II || 0),
        selfFunded:
          result.selfFunded +
          Number(item.Self_Funded_IHHL || 0)
      }),
      {
        phase1Households: 0,
        phase1Covered: 0,
        phase2Households: 0,
        phase2IHHL: 0,
        selfFunded: 0
      }
    );
  }, [talukaData]);

  if (loading) {
    return (
      <div className="san-state">
        <RefreshCw className="san-spin" size={28} />
        <p>Loading sanitation data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="san-state san-error">
        <h3>Unable to load sanitation data</h3>
        <p>{error}</p>
        <button onClick={fetchData} className="san-refresh-button">
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="san-state">
        <p>No sanitation summary data is available.</p>
        <button onClick={fetchData} className="san-refresh-button">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="sanitation-page">

      {/* Page Header */}
      <div className="san-welcome-panel">
        <div>
          <div className="san-eyebrow">PUBLIC SANITATION ANALYSIS</div>
          <h2>Sanitation Coverage</h2>
          <p>
            Household sanitation coverage across all six talukas
            of Nandurbar district under Phase I and Phase II.
          </p>
        </div>

        <button
          className="san-refresh-button"
          onClick={fetchData}
          title="Refresh sanitation data"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="san-stats-grid">
        <StatCard
          title="Total Talukas"
          value={numberFormat(summary.total_talukas)}
          subtitle="Across Nandurbar district"
          icon={Building2}
        />

        <StatCard
          title="Phase I Households"
          value={numberFormat(summary.phase_1.total_households)}
          subtitle="Households covered under Phase I"
          icon={Home}
        />

        <StatCard
          title="Phase II Households"
          value={numberFormat(summary.phase_2.total_households)}
          subtitle="Households reported under Phase II"
          icon={Users}
        />

        <StatCard
          title="Self-funded IHHL"
          value={numberFormat(
            summary.additional_information.self_funded_ihhl
          )}
          subtitle="Additional self-funded toilets"
          icon={ShieldCheck}
        />
      </div>

      {/* Coverage Overview */}
      <section className="san-section">
        <div className="san-section-heading">
          <div>
            <h3>District Coverage Overview</h3>
            <p>Reported household coverage under both programme phases</p>
          </div>
          <CheckCircle2 size={23} className="san-success-icon" />
        </div>

        <div className="san-coverage-grid">
          <CoverageBar
            title="Phase I Coverage"
            covered={summary.phase_1.covered_households}
            total={summary.phase_1.total_households}
          />

          <CoverageBar
            title="Phase II IHHL Reporting"
            covered={summary.phase_2.reported_ihhl}
            total={summary.phase_2.total_households}
          />
        </div>

        <div className="san-coverage-note">
          Both phases report 100% coverage in the supplied dataset.
          These are separate programme measures, not a combined
          household coverage percentage.
        </div>
      </section>

      {/* Taluka Chart */}
      <section className="san-section">
        <div className="san-section-heading">
          <div>
            <h3>Taluka-wise Household Coverage</h3>
            <p>Comparison of reported covered households in each phase</p>
          </div>
        </div>

        <div className="san-chart-container">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{
                  top: 15,
                  right: 20,
                  left: 15,
                  bottom: 55
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="taluka"
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                  height={65}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  tickFormatter={numberFormat}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value) => numberFormat(value)}
                />
                <Legend verticalAlign="top" />
                <Bar
                  dataKey="Phase I"
                  fill="#26866c"
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="Phase II"
                  fill="#4b83c3"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="san-empty">No taluka data available.</p>
          )}
        </div>
      </section>

      {/* Taluka Table */}
      <section className="san-section">
        <div className="san-section-heading">
          <div>
            <h3>Taluka-wise Detailed Report</h3>
            <p>Household counts and reported coverage by taluka</p>
          </div>
        </div>

        <div className="san-table-wrapper">
          <table className="san-table">
            <thead>
              <tr>
                <th>Taluka</th>
                <th>Phase I Households</th>
                <th>Phase I Covered</th>
                <th>Phase I %</th>
                <th>Phase II Households</th>
                <th>IHHL Reported</th>
                <th>Phase II %</th>
                <th>Self-funded IHHL</th>
              </tr>
            </thead>

            <tbody>
              {talukaData.map((item) => (
                <tr key={item.Block_Name}>
                  <td className="san-taluka-name">
                    {item.Block_Name}
                  </td>
                  <td>
                    {numberFormat(item.Total_Households_Phase_I)}
                  </td>
                  <td>
                    {numberFormat(item.Total_Coverage_Phase_I)}
                  </td>
                  <td>
                    <span className="san-percent">
                      {item.Phase_I_Coverage_Percentage}%
                    </span>
                  </td>
                  <td>
                    {numberFormat(item.Total_Households_Phase_II)}
                  </td>
                  <td>
                    {numberFormat(item.IHHL_Reported_Phase_II)}
                  </td>
                  <td>
                    <span className="san-percent">
                      {item.Phase_II_Coverage_Percentage}%
                    </span>
                  </td>
                  <td>
                    {numberFormat(item.Self_Funded_IHHL)}
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr>
                <td>Total</td>
                <td>{numberFormat(totals.phase1Households)}</td>
                <td>{numberFormat(totals.phase1Covered)}</td>
                <td>100%</td>
                <td>{numberFormat(totals.phase2Households)}</td>
                <td>{numberFormat(totals.phase2IHHL)}</td>
                <td>100%</td>
                <td>{numberFormat(totals.selfFunded)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Data Quality and Observations */}
      <section className="san-insights-grid">
        <div className="san-insight-card">
          <div className="san-insight-icon">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <h4>Phase I Reporting</h4>
            <p>
              All {numberFormat(summary.phase_1.total_households)}
              {' '}households are reported as covered. No uncovered
              households are reported in the summary.
            </p>
          </div>
        </div>

        <div className="san-insight-card">
          <div className="san-insight-icon">
            <Droplets size={21} />
          </div>
          <div>
            <h4>Phase II Reporting</h4>
            <p>
              {numberFormat(summary.phase_2.reported_ihhl)}
              {' '}IHHL are reported against
              {' '}{numberFormat(summary.phase_2.total_households)}
              {' '}Phase II households.
            </p>
          </div>
        </div>

        <div className="san-insight-card">
          <div className="san-insight-icon">
            <Home size={21} />
          </div>
          <div>
            <h4>Self-funded Toilets</h4>
            <p>
              {numberFormat(
                summary.additional_information.self_funded_ihhl
              )}
              {' '}self-funded IHHL are additionally reported
              in the Shahada taluka data.
            </p>
          </div>
        </div>
      </section>

      {/* Data Note */}
      <div className="san-data-note">
        <strong>Data interpretation:</strong>
        <p>
          Phase I coverage, Phase II IHHL reporting and self-funded
          IHHL are displayed as separate source measures. The combined
          household total is {numberFormat(
            summary.additional_information.combined_total_households
          )} as reported by the API. Reported 100% coverage describes
          the supplied administrative data and does not independently
          verify the physical condition or usage of toilets.
        </p>
      </div>

    </div>
  );
}

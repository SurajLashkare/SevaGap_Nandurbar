
import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  Layers,
  MapPin,
  RefreshCw,
  Route,
  Trees,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  GeoJSON,
  MapContainer,
  TileLayer,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './TransportationPage.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

const numberFormat = (value) =>
  Number(value || 0).toLocaleString('en-IN')

const decimalFormat = (value) =>
  Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const roadColors = {
  'Village road': '#2563eb',
  'Cart track': '#d97706',
  'Other district road': '#059669',
  'Major district road': '#7c3aed',
  'State highway': '#dc2626',
  'National highway': '#0891b2',
  Footpath: '#64748b',
  'Not classified': '#a1a1aa',
}

const surfaceColors = {
  'Not Reported': '#94a3b8',
  Sealed: '#16a34a',
  'Unclear / Requires Verification': '#f59e0b',
}

async function fetchJson(url) {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`API request failed (${response.status}): ${url}`)
  }

  return response.json()
}

async function fetchCompleteNetwork() {
  const pageSize = 1000

  const firstPage = await fetchJson(
    `${API_BASE}/api/transportation/network?skip=0&limit=${pageSize}`
  )

  const totalRecords = Number(firstPage.total_records || 0)
  const allFeatures = [...(firstPage.features || [])]

  const offsets = []

  for (let offset = pageSize; offset < totalRecords; offset += pageSize) {
    offsets.push(offset)
  }

  const remainingPages = await Promise.all(
    offsets.map((offset) =>
      fetchJson(
        `${API_BASE}/api/transportation/network?skip=${offset}&limit=${pageSize}`
      )
    )
  )

  remainingPages.forEach((page) => {
    allFeatures.push(...(page.features || []))
  })

  return {
    type: 'FeatureCollection',
    features: allFeatures,
    total_records: totalRecords,
    returned_records: allFeatures.length,
    district: firstPage.district,
  }
}

function FitNetworkBounds({ data }) {
  const map = useMap()

  useEffect(() => {
    if (!data?.features?.length) return

    const layer = L.geoJSON(data)
    const bounds = layer.getBounds()

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [20, 20], maxZoom: 12 })
    }
  }, [data, map])

  return null
}

function RoadMap({ data }) {
  const roadStyle = (feature) => {
    const roadClass = feature?.properties?.road_class

    return {
      color: roadColors[roadClass] || '#64748b',
      weight:
        roadClass === 'National highway'
          ? 3
          : roadClass === 'State highway'
            ? 2.5
            : roadClass === 'Village road'
              ? 1.5
              : 1,
      opacity: 0.75,
    }
  }

  return (
    <MapContainer
      center={[21.37, 74.2]}
      zoom={9}
      scrollWheelZoom
      className="transport-map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {data?.features?.length > 0 && (
        <>
          <GeoJSON
            key={data.features.length}
            data={data}
            style={roadStyle}
            onEachFeature={(feature, layer) => {
              const properties = feature.properties || {}

              layer.bindPopup(`
                <div class="transport-popup">
                  <strong>${properties.road_class || 'Unclassified road'}</strong><br/>
                  Surface: ${properties.surface || 'Not reported'}<br/>
                  Length: ${decimalFormat(properties.length_km)} km<br/>
                  Bridge: ${properties.is_bridge ? 'Yes' : 'No'}
                </div>
              `)
            }}
          />
          <FitNetworkBounds data={data} />
        </>
      )}
    </MapContainer>
  )
}

function TransportationPage() {
  const [summary, setSummary] = useState(null)
  const [roadCategories, setRoadCategories] = useState([])
  const [surfaceDistribution, setSurfaceDistribution] = useState([])
  const [network, setNetwork] = useState(null)

  const [selectedRoadClass, setSelectedRoadClass] = useState('All')
  const [selectedSurface, setSelectedSurface] = useState('All')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadTransportationData = async () => {
    setLoading(true)
    setError('')

    try {
      const [
        summaryData,
        roadData,
        surfaceData,
        networkData,
      ] = await Promise.all([
        fetchJson(`${API_BASE}/api/transportation/summary`),
        fetchJson(`${API_BASE}/api/transportation/road-categories`),
        fetchJson(`${API_BASE}/api/transportation/surface-distribution`),
        fetchCompleteNetwork(),
      ])

      setSummary(summaryData)
      setRoadCategories(roadData.data || [])
      setSurfaceDistribution(surfaceData.data || [])
      setNetwork(networkData)
    } catch (err) {
      setError(
        err.message ||
          'Unable to load Transportation data. Please check the backend.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTransportationData()
  }, [])

  const filteredFeatures = useMemo(() => {
    if (!network?.features) return []

    return network.features.filter((feature) => {
      const properties = feature.properties || {}

      const matchesRoad =
        selectedRoadClass === 'All' ||
        properties.road_class === selectedRoadClass

      const matchesSurface =
        selectedSurface === 'All' ||
        properties.surface === selectedSurface

      return matchesRoad && matchesSurface
    })
  }, [network, selectedRoadClass, selectedSurface])

  const filteredNetwork = useMemo(
    () => ({
      type: 'FeatureCollection',
      features: filteredFeatures,
    }),
    [filteredFeatures]
  )

  const totalReportedSurface = useMemo(
    () =>
      surfaceDistribution.reduce(
        (total, item) => total + Number(item.Road_Segment_Count || 0),
        0
      ),
    [surfaceDistribution]
  )

  const surfaceChartData = useMemo(
    () =>
      surfaceDistribution.map((item) => ({
        name: item.Surface_Category,
        value: Number(item.Road_Segment_Count || 0),
        percentage: Number(item.Percentage || 0),
      })),
    [surfaceDistribution]
  )

  const roadChartData = useMemo(
    () =>
      roadCategories.map((item) => ({
        name: item.road_class,
        segments: Number(item.Road_Segment_Count || 0),
        length: Number(item.Total_Length_KM || 0),
      })),
    [roadCategories]
  )

  if (loading) {
    return (
      <div className="transport-state">
        <RefreshCw className="transport-spin" size={28} />
        <h2>Loading Transportation Data</h2>
        <p>
          Fetching road information and loading the complete network map.
          This may take a little longer because the network contains thousands
          of road segments.
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="transport-state transport-error">
        <AlertTriangle size={32} />
        <h2>Unable to Load Transportation Data</h2>
        <p>{error}</p>
        <button
          type="button"
          className="transport-primary-btn"
          onClick={loadTransportationData}
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="transport-page">
      <section className="transport-welcome">
        <div>
          <span className="transport-eyebrow">
            NANDURBAR DISTRICT · INFRASTRUCTURE
          </span>
          <h1>Transportation & Road Network</h1>
          <p>
            Explore the mapped road network, road classifications and
            available surface information across Nandurbar district.
          </p>
        </div>

        <button
          type="button"
          className="transport-refresh-btn"
          onClick={loadTransportationData}
        >
          <RefreshCw size={16} />
          Refresh data
        </button>
      </section>

      <section className="transport-kpi-grid">
        <article className="transport-kpi-card">
          <div className="transport-kpi-icon blue">
            <Route size={21} />
          </div>
          <span>Total road segments</span>
          <strong>{numberFormat(summary?.total_road_segments)}</strong>
          <small>Mapped road features</small>
        </article>

        <article className="transport-kpi-card">
          <div className="transport-kpi-icon green">
            <Activity size={21} />
          </div>
          <span>Total road length</span>
          <strong>{decimalFormat(summary?.total_road_length_km)} km</strong>
          <small>Combined mapped length</small>
        </article>

        <article className="transport-kpi-card">
          <div className="transport-kpi-icon purple">
            <Layers size={21} />
          </div>
          <span>Road categories</span>
          <strong>{numberFormat(summary?.road_categories)}</strong>
          <small>Different road classifications</small>
        </article>

        <article className="transport-kpi-card">
          <div className="transport-kpi-icon orange">
            <Trees size={21} />
          </div>
          <span>Surface categories</span>
          <strong>{numberFormat(summary?.surface_categories)}</strong>
          <small>Recorded surface classifications</small>
        </article>
      </section>

      <section className="transport-section">
        <div className="transport-section-heading">
          <div>
            <span className="transport-eyebrow">GEOGRAPHIC VISUALIZATION</span>
            <h2>Interactive Road Network Map</h2>
            <p>
              View mapped road segments and select individual roads to inspect
              their available attributes.
            </p>
          </div>
          <div className="transport-map-count">
            <MapPin size={16} />
            {numberFormat(filteredFeatures.length)} /{' '}
            {numberFormat(network?.total_records)} roads
          </div>
        </div>

        <div className="transport-map-filters">
          <label>
            Road category
            <select
              value={selectedRoadClass}
              onChange={(event) => setSelectedRoadClass(event.target.value)}
            >
              <option value="All">All road categories</option>
              {roadCategories.map((item) => (
                <option key={item.road_class} value={item.road_class}>
                  {item.road_class}
                </option>
              ))}
            </select>
          </label>

          <label>
            Surface type
            <select
              value={selectedSurface}
              onChange={(event) => setSelectedSurface(event.target.value)}
            >
              <option value="All">All surface types</option>
              {surfaceDistribution.map((item) => (
                <option
                  key={item.Surface_Category}
                  value={item.Surface_Category}
                >
                  {item.Surface_Category}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="transport-reset-btn"
            onClick={() => {
              setSelectedRoadClass('All')
              setSelectedSurface('All')
            }}
          >
            Reset filters
          </button>
        </div>

        <div className="transport-map-wrapper">
          <RoadMap data={filteredNetwork} />
        </div>

        <div className="transport-map-legend">
          {roadCategories.map((item) => (
            <span key={item.road_class}>
              <i
                style={{
                  backgroundColor:
                    roadColors[item.road_class] || '#64748b',
                }}
              />
              {item.road_class}
            </span>
          ))}
        </div>
      </section>

      <section className="transport-chart-grid">
        <article className="transport-panel">
          <div className="transport-panel-heading">
            <div>
              <span className="transport-eyebrow">ROAD CLASSIFICATION</span>
              <h2>Road Segments by Category</h2>
            </div>
          </div>

          <div className="transport-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={roadChartData}
                layout="vertical"
                margin={{ top: 8, right: 25, left: 20, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={numberFormat}
                  fontSize={11}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={145}
                  fontSize={10}
                />
                <Tooltip
                  formatter={(value) => [
                    numberFormat(value),
                    'Road segments',
                  ]}
                />
                <Bar dataKey="segments" name="Road segments" radius={[0, 5, 5, 0]}>
                  {roadChartData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={roadColors[item.name] || '#64748b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="transport-panel">
          <div className="transport-panel-heading">
            <div>
              <span className="transport-eyebrow">ROAD SURFACE</span>
              <h2>Surface Distribution</h2>
            </div>
          </div>

          <div className="transport-chart transport-pie-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={surfaceChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="46%"
                  outerRadius={105}
                  innerRadius={55}
                  paddingAngle={2}
                >
                  {surfaceChartData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={surfaceColors[item.name] || '#64748b'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [
                    `${numberFormat(value)} segments`,
                    name,
                  ]}
                />
                <Legend
                  verticalAlign="bottom"
                  height={45}
                  wrapperStyle={{ fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="transport-panel transport-table-panel">
        <div className="transport-panel-heading">
          <div>
            <span className="transport-eyebrow">DETAILED BREAKDOWN</span>
            <h2>Road Category Summary</h2>
            <p>Segment count and mapped length for each road category.</p>
          </div>
        </div>

        <div className="transport-table-scroll">
          <table className="transport-table">
            <thead>
              <tr>
                <th>Road category</th>
                <th>Road segments</th>
                <th>Total length (km)</th>
                <th>Average length (km)</th>
              </tr>
            </thead>
            <tbody>
              {roadCategories.map((item) => (
                <tr key={item.road_class}>
                  <td>
                    <span className="transport-road-name">
                      <i
                        style={{
                          backgroundColor:
                            roadColors[item.road_class] || '#64748b',
                        }}
                      />
                      {item.road_class}
                    </span>
                  </td>
                  <td>{numberFormat(item.Road_Segment_Count)}</td>
                  <td>{decimalFormat(item.Total_Length_KM)}</td>
                  <td>{decimalFormat(item.Average_Length_KM)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="transport-panel transport-table-panel">
        <div className="transport-panel-heading">
          <div>
            <span className="transport-eyebrow">SURFACE INFORMATION</span>
            <h2>Road Surface Details</h2>
            <p>
              Distribution of surface classifications in the mapped road data.
            </p>
          </div>
        </div>

        <div className="transport-surface-list">
          {surfaceDistribution.map((item) => (
            <div className="transport-surface-row" key={item.Surface_Category}>
              <div className="transport-surface-label">
                <span>
                  <i
                    style={{
                      backgroundColor:
                        surfaceColors[item.Surface_Category] || '#64748b',
                    }}
                  />
                  {item.Surface_Category}
                </span>
                <strong>{Number(item.Percentage || 0).toFixed(2)}%</strong>
              </div>
              <div className="transport-progress-track">
                <div
                  className="transport-progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Number(item.Percentage || 0)
                    )}%`,
                    backgroundColor:
                      surfaceColors[item.Surface_Category] || '#64748b',
                  }}
                />
              </div>
              <small>
                {numberFormat(item.Road_Segment_Count)} road segments
              </small>
            </div>
          ))}
        </div>
      </section>

      <section className="transport-insight-grid">
        <article className="transport-insight-card">
          <div className="transport-insight-icon blue">
            <Route size={20} />
          </div>
          <h3>Village roads form the largest category</h3>
          <p>
            The dataset contains 5,998 village-road segments with a mapped
            length of 1,322.96 km.
          </p>
        </article>

        <article className="transport-insight-card">
          <div className="transport-insight-icon orange">
            <AlertTriangle size={20} />
          </div>
          <h3>Surface information needs improvement</h3>
          <p>
            Surface information is not reported for 6,790 road segments
            ({' '}
            {(
              (6790 / Math.max(Number(summary?.total_road_segments || 1), 1)) *
              100
            ).toFixed(2)}
            % based on the summary segment count). This limits surface-based
            assessment.
          </p>
        </article>

        <article className="transport-insight-card">
          <div className="transport-insight-icon green">
            <Layers size={20} />
          </div>
          <h3>Multiple road classifications are mapped</h3>
          <p>
            The road network includes national and state highways, district
            roads, village roads, cart tracks and footpaths.
          </p>
        </article>
      </section>

      <section className="transport-data-note">
        <div className="transport-note-icon">
          <AlertTriangle size={20} />
        </div>
        <div>
          <h3>Data interpretation and limitations</h3>
          <p>
            The road network is based on mapped OpenStreetMap road features.
            A surface value of “Not Reported” means the surface attribute is
            unavailable in the dataset; it does not mean the road is unsealed
            or unusable. Map coverage and road attributes may require
            verification against official local records.
          </p>
          <p className="transport-note-foot">
            Surface categories represented: {numberFormat(totalReportedSurface)}{' '}
            segments. Network features loaded: {numberFormat(network?.returned_records)}{' '}
            of {numberFormat(network?.total_records)}.
          </p>
        </div>
      </section>
    </div>
  )
}

export default TransportationPage

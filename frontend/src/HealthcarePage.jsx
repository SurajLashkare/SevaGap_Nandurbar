
import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  HeartPulse,
  MapPin,
  Navigation,
  Search,
  ShieldAlert,
  Hospital,
  RefreshCw,
  Route,
  XCircle,
} from 'lucide-react'

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'
import './HealthcarePage.css'

const API = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

// Safely validate latitude and longitude values.
function hasUsableCoordinates(item) {
  if (!item || !item.has_coordinates) return false

  const latitude = item.latitude
  const longitude = item.longitude

  if (
    latitude === null ||
    latitude === undefined ||
    longitude === null ||
    longitude === undefined ||
    String(latitude).trim() === '' ||
    String(longitude).trim() === ''
  ) {
    return false
  }

  return (
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude))
  )
}

function number(value) {
  const result = Number(value)
  return Number.isFinite(result)
    ? result.toLocaleString('en-IN')
    : '0'
}

function distance(value) {
  const result = Number(value)
  return Number.isFinite(result)
    ? `${result.toFixed(4)} km`
    : 'Not available'
}

function HealthcareStat({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = '',
}) {
  return (
    <div className="health-stat">
      <div className="health-stat-top">
        <span>{title}</span>
        <div className={`health-stat-icon ${tone}`}>
          <Icon size={20} />
        </div>
      </div>

      <strong>{value}</strong>
      <small>{subtitle}</small>
    </div>
  )
}

function StatusLabel({ children, type = 'neutral' }) {
  return (
    <span className={`health-status ${type}`}>
      {children}
    </span>
  )
}

function HealthcareMap({ facilities }) {
  const mappedFacilities = facilities.filter(hasUsableCoordinates)

  return (
    <div className="health-map-wrapper">
      {mappedFacilities.length > 0 ? (
        <MapContainer
          center={[21.455, 74.365]}
          zoom={9}
          scrollWheelZoom={true}
          className="health-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {mappedFacilities.map((facility) => (
            <CircleMarker
              key={facility.Sr_No}
              center={[
                Number(facility.latitude),
                Number(facility.longitude),
              ]}
              radius={9}
              pathOptions={{
                color: '#ffffff',
                weight: 2,
                fillColor: '#278653',
                fillOpacity: 0.95,
              }}
            >
              <Popup>
                <div className="health-map-popup">
                  <strong>{facility.Hospital_Name}</strong>
                  <span>{facility.provisional_location}</span>
                  <span>{facility.Location}</span>
                  <small>
                    {Number(facility.latitude).toFixed(6)},
                    {' '}
                    {Number(facility.longitude).toFixed(6)}
                  </small>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      ) : (
        <div className="health-empty-map">
          <MapPin size={30} />
          <p>No facilities with usable coordinates are available.</p>
        </div>
      )}
    </div>
  )
}

function HealthcarePage() {
  const [facilities, setFacilities] = useState([])
  const [roadRecords, setRoadRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [locationFilter, setLocationFilter] = useState('all')
  const [coordinateFilter, setCoordinateFilter] = useState('all')

  async function loadHealthcare() {
    setLoading(true)
    setError('')

    try {
      const [facilityResponse, roadResponse] = await Promise.all([
        fetch(`${API}/api/healthcare/facilities`),
        fetch(`${API}/api/healthcare/road-proximity`),
      ])

      if (!facilityResponse.ok) {
        throw new Error(
          `Healthcare facilities API returned HTTP ${facilityResponse.status}`
        )
      }

      if (!roadResponse.ok) {
        throw new Error(
          `Healthcare road-proximity API returned HTTP ${roadResponse.status}`
        )
      }

      const facilityResult = await facilityResponse.json()
      const roadResult = await roadResponse.json()

      if (!Array.isArray(facilityResult.data)) {
        throw new Error(
          'Healthcare facilities response has an unexpected format.'
        )
      }

      if (!Array.isArray(roadResult.data)) {
        throw new Error(
          'Healthcare road-proximity response has an unexpected format.'
        )
      }

      setFacilities(facilityResult.data)
      setRoadRecords(roadResult.data)
    } catch (err) {
      setError(
        err.message || 'An unexpected error occurred while loading healthcare data.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHealthcare()
  }, [])

  const coordinateCount = facilities.filter(
    hasUsableCoordinates
  ).length

  const missingCount = facilities.length - coordinateCount

  const verificationCount = facilities.filter(
    item => item.provisional_location === 'Needs Verification'
  ).length

  const matchedCount = roadRecords.filter(
    item => item.classification_review_status?.startsWith('MATCH')
  ).length

  // Keep this hook above all conditional returns.
  const filteredFacilities = useMemo(() => {
    const query = search.trim().toLowerCase()

    return facilities.filter(item => {
      const searchableText = [
        item.Hospital_Name,
        item.Location,
        item.Address_Original_First_Line,
        item.provisional_location,
        item.Pincode,
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        !query || searchableText.includes(query)

      const matchesLocation =
        locationFilter === 'all' ||
        item.provisional_location === locationFilter

      const coordinatesAvailable = hasUsableCoordinates(item)

      const matchesCoordinates =
        coordinateFilter === 'all' ||
        (coordinateFilter === 'mapped' && coordinatesAvailable) ||
        (coordinateFilter === 'missing' && !coordinatesAvailable)

      return (
        matchesSearch &&
        matchesLocation &&
        matchesCoordinates
      )
    })
  }, [
    facilities,
    search,
    locationFilter,
    coordinateFilter,
  ])

  if (loading) {
    return (
      <>
        <div className="health-page-heading">
          <div>
            <h2>Healthcare</h2>
            <p>Healthcare facility and location accessibility analysis</p>
          </div>
        </div>

        <div className="health-loading">
          <RefreshCw className="health-spin" size={25} />
          <span>Loading healthcare records...</span>
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        <div className="health-page-heading">
          <div>
            <h2>Healthcare</h2>
            <p>Healthcare facility and location accessibility analysis</p>
          </div>
        </div>

        <div className="health-error">
          <AlertTriangle size={22} />

          <div>
            <strong>Unable to load healthcare data</strong>
            <p>{error}</p>

            <button onClick={loadHealthcare}>
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        </div>
      </>
    )
  }

  return (
    <div className="healthcare-page">

      <section className="health-welcome">
        <div>
          <span>HEALTHCARE INFRASTRUCTURE ANALYSIS</span>

          <h2>Understanding healthcare facility coverage.</h2>

          <p>
            Explore recorded healthcare facilities, examine coordinate
            availability and review location classification and
            approximate road proximity across Nandurbar district.
          </p>
        </div>

        <div className="health-welcome-icon">
          <HeartPulse size={52} />
        </div>
      </section>

      <div className="health-section-heading">
        <div>
          <h2>Healthcare at a glance</h2>
          <p>
            Summary of the healthcare facility records available in the dataset
          </p>
        </div>

        <button
          className="health-refresh"
          onClick={loadHealthcare}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="health-stats-grid">
        <HealthcareStat
          title="Total facilities"
          value={number(facilities.length)}
          subtitle="Healthcare records"
          icon={Hospital}
        />

        <HealthcareStat
          title="With coordinates"
          value={number(coordinateCount)}
          subtitle="Facilities available on map"
          icon={MapPin}
          tone="success"
        />

        <HealthcareStat
          title="Without coordinates"
          value={number(missingCount)}
          subtitle="Require coordinate verification"
          icon={AlertTriangle}
          tone="warning"
        />

        <HealthcareStat
          title="Needs verification"
          value={number(verificationCount)}
          subtitle="Provisional location classification"
          icon={ShieldAlert}
          tone="danger"
        />
      </div>

      <div className="health-content-grid">

        <section className="health-panel">
          <div className="health-section-heading">
            <div>
              <h2>Coordinate availability</h2>
              <p>
                Recorded location information for healthcare facilities
              </p>
            </div>
          </div>

          <div className="health-availability">
            <div className="health-availability-number">
              {facilities.length
                ? ((coordinateCount / facilities.length) * 100).toFixed(2)
                : '0.00'}%
            </div>

            <span>Facilities with coordinates</span>
          </div>

          <div className="health-progress-track">
            <div
              className="health-progress-fill"
              style={{
                width: `${
                  facilities.length
                    ? (coordinateCount / facilities.length) * 100
                    : 0
                }%`,
              }}
            />
          </div>

          <div className="health-legend">
            <span>
              <i className="health-dot mapped" />
              With coordinates: <strong>{coordinateCount}</strong>
            </span>

            <span>
              <i className="health-dot missing" />
              Without coordinates: <strong>{missingCount}</strong>
            </span>
          </div>

          <p className="health-data-note">
            Coordinate availability indicates whether usable latitude and
            longitude values are recorded. It does not independently confirm
            the accuracy of every location.
          </p>
        </section>

        <section className="health-panel">
          <div className="health-section-heading">
            <div>
              <h2>Road-proximity audit</h2>
              <p>
                Records with available coordinates and proximity analysis
              </p>
            </div>
          </div>

          <div className="health-audit-stats">
            <div>
              <strong>{number(roadRecords.length)}</strong>
              <span>Audited records</span>
            </div>

            <div>
              <strong>{number(matchedCount)}</strong>
              <span>Reviewed matches</span>
            </div>

            <div>
              <strong>{number(roadRecords.length - matchedCount)}</strong>
              <span>Require review</span>
            </div>
          </div>

          <p className="health-data-note">
            Nearest-road distances are approximate spatial measurements.
            They do not represent actual travel distance, travel time or
            confirmed road connectivity.
          </p>
        </section>

      </div>

      <div className="health-section-heading">
        <div>
          <h2>Healthcare facility map</h2>
          <p>
            Only facilities with recorded latitude and longitude are shown.
          </p>
        </div>
      </div>

      <section className="health-panel health-map-panel">

        <div className="health-map-legend">
          <span>
            <i className="health-dot mapped" />
            Recorded facility coordinates
          </span>

          <span>
            <MapPin size={14} />
            {coordinateCount} mapped facilities
          </span>
        </div>

        <HealthcareMap facilities={facilities} />

        <p className="health-data-note">
          Map coordinates are taken directly from the healthcare dataset.
          Facilities without coordinates are intentionally not plotted.
        </p>

      </section>

      <div className="health-section-heading">
        <div>
          <h2>Healthcare facility directory</h2>
          <p>
            Search and filter the recorded healthcare facilities
          </p>
        </div>
      </div>

      <section className="health-panel">

        <div className="health-filters">

          <div className="health-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search hospital, address or pincode..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                <XCircle size={16} />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by location"
            value={locationFilter}
            onChange={event => setLocationFilter(event.target.value)}
          >
            <option value="all">All locations</option>
            <option value="Shahada">Shahada</option>
            <option value="Nandurbar">Nandurbar</option>
            <option value="Needs Verification">Needs Verification</option>
          </select>

          <select
            aria-label="Filter by coordinate availability"
            value={coordinateFilter}
            onChange={event => setCoordinateFilter(event.target.value)}
          >
            <option value="all">All coordinate records</option>
            <option value="mapped">With coordinates</option>
            <option value="missing">Without coordinates</option>
          </select>

        </div>

        <div className="health-results-count">
          Showing {filteredFacilities.length} of {facilities.length} facilities
        </div>

        <div className="health-table-scroll">
          <table className="health-table">

            <thead>
              <tr>
                <th>Facility name</th>
                <th>Provisional location</th>
                <th>Address</th>
                <th>Pincode</th>
                <th>Coordinates</th>
                <th>Review status</th>
              </tr>
            </thead>

            <tbody>
              {filteredFacilities.map(item => {
                const coordinatesAvailable = hasUsableCoordinates(item)

                return (
                  <tr key={item.Sr_No}>

                    <td>
                      <strong>
                        {item.Hospital_Name || 'Unnamed facility'}
                      </strong>
                      <small>Record ID: {item.Sr_No}</small>
                    </td>

                    <td>
                      {item.provisional_location || 'Not available'}
                    </td>

                    <td>
                      {item.Location || 'Not available'}
                    </td>

                    <td>{item.Pincode || '—'}</td>

                    <td>
                      {coordinatesAvailable ? (
                        <StatusLabel type="success">
                          Available
                        </StatusLabel>
                      ) : (
                        <StatusLabel type="warning">
                          Missing
                        </StatusLabel>
                      )}
                    </td>

                    <td>
                      {item.provisional_location === 'Needs Verification' ? (
                        <StatusLabel type="danger">
                          Needs verification
                        </StatusLabel>
                      ) : coordinatesAvailable ? (
                        <StatusLabel type="success">
                          Coordinates recorded
                        </StatusLabel>
                      ) : (
                        <StatusLabel type="warning">
                          Location review
                        </StatusLabel>
                      )}
                    </td>

                  </tr>
                )
              })}

              {filteredFacilities.length === 0 && (
                <tr>
                  <td colSpan="6" className="health-empty-table">
                    No facilities match the selected search and filters.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </section>

      <div className="health-section-heading">
        <div>
          <h2>Road-proximity analysis</h2>
          <p>
            Approximate distance from audited facility coordinates to the
            nearest mapped road segment
          </p>
        </div>
      </div>

      <section className="health-panel">

        <div className="health-table-scroll">
          <table className="health-table">

            <thead>
              <tr>
                <th>Healthcare facility</th>
                <th>Provisional location</th>
                <th>Nearest road</th>
                <th>Approx. distance</th>
                <th>Location review</th>
              </tr>
            </thead>

            <tbody>
              {roadRecords.map(item => {
                const reviewed =
                  item.classification_review_status?.startsWith('MATCH')

                return (
                  <tr key={item.Hospital_Name}>

                    <td>
                      <strong>{item.Hospital_Name}</strong>
                    </td>

                    <td>{item.provisional_location}</td>

                    <td>
                      {item.nearest_road_class || 'Not available'}
                    </td>

                    <td>
                      <strong>
                        {distance(item.approx_nearest_road_km)}
                      </strong>
                    </td>

                    <td>
                      {reviewed ? (
                        <StatusLabel type="success">
                          <CheckCircle2 size={12} />
                          Reviewed match
                        </StatusLabel>
                      ) : (
                        <StatusLabel type="danger">
                          <AlertTriangle size={12} />
                          Needs verification
                        </StatusLabel>
                      )}
                    </td>

                  </tr>
                )
              })}

              {roadRecords.length === 0 && (
                <tr>
                  <td colSpan="5" className="health-empty-table">
                    No road-proximity records are available.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        <div className="health-audit-note">
          <Navigation size={18} />

          <p>
            A nearby mapped road does not establish that a facility has a
            usable entrance, direct road connection or a particular level
            of emergency accessibility. The distance values should be
            interpreted as preliminary spatial indicators.
          </p>
        </div>

      </section>

      <div className="health-observation-grid">

        <div className="health-observation warning">
          <AlertTriangle size={21} />

          <div>
            <strong>
              {number(missingCount)} facilities lack coordinates
            </strong>
            <p>
              These records cannot be accurately plotted on the map.
            </p>
          </div>
        </div>

        <div className="health-observation warning">
          <ShieldAlert size={21} />

          <div>
            <strong>
              {number(verificationCount)} locations need verification
            </strong>
            <p>
              Provisional location classifications require further review.
            </p>
          </div>
        </div>

        <div className="health-observation success">
          <CheckCircle2 size={21} />

          <div>
            <strong>
              {number(matchedCount)} road classifications reviewed
            </strong>
            <p>
              These records have a reviewed source-address match.
            </p>
          </div>
        </div>

        <div className="health-observation neutral">
          <Route size={21} />

          <div>
            <strong>
              {number(roadRecords.length)} road-proximity records
            </strong>
            <p>
              Only a subset of the facility records has proximity data.
            </p>
          </div>
        </div>

      </div>

      <p className="health-final-note">
        Data source: SevaGap Healthcare API. Facility coordinates,
        provisional locations and road-proximity measurements are
        presented as recorded in the source dataset. Missing or
        unverified information is not inferred or substituted.
      </p>

    </div>
  )
}

export default HealthcarePage

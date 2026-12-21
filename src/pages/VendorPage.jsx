import { Link, useParams } from 'react-router'
import { useVendors } from '../hooks/useVendors.js'
import { useMenu } from '../hooks/useMenu.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import RatingsSection from '../features/ratings/RatingsSection.jsx' // Ratings · 2416969

// The :id part of /vendor/:id arrives through useParams().
function VendorPage() {
  const { id } = useParams()
  const { vendors, loading, error, reload } = useVendors()
  const { menu, loading: menuLoading, error: menuError } = useMenu(id)

  if (loading || menuLoading) return <Loading />
  if (error || menuError) return <ErrorMessage message={error || menuError} onRetry={reload} />

  const vendor = vendors.find((v) => v.id === id)
  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>
        <p className="muted">There is no vendor called “{id}”. <Link to="/">Back to vendors</Link></p>
      </section>
    )
  }

  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>
      <MenuList items={menu} vendor={vendor} />
      <RatingsSection vendor={vendor} />{/* Ratings · 2416969 */}
    </section>
  )
}

export default VendorPage

import { useState, useEffect } from 'react';
import api from '../services/api';
import './SearchPages.css';

export default function ListingSearchPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    minRent: '',
    maxRent: '',
    location: '',
  });

  useEffect(() => {
    searchListings();
  }, []);

  const searchListings = async () => {
    try {
      const res = await api.get('/listings/search', { params: filters });
      setListings(res.data.listings || []);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      <h1>Find Listings</h1>
      
      <div className="search-filters">
        <input
          id="minRent"
          name="minRent"
          type="number"
          placeholder="Min Rent"
          value={filters.minRent}
          onChange={(e) => setFilters({...filters, minRent: e.target.value})}
          aria-label="Minimum rent"
        />
        <input
          id="maxRent"
          name="maxRent"
          type="number"
          placeholder="Max Rent"
          value={filters.maxRent}
          onChange={(e) => setFilters({...filters, maxRent: e.target.value})}
          aria-label="Maximum rent"
        />
        <input
          id="location"
          name="location"
          type="text"
          placeholder="Location"
          value={filters.location}
          onChange={(e) => setFilters({...filters, location: e.target.value})}
          aria-label="Location"
        />
        <button onClick={searchListings} className="btn-search">Search</button>
      </div>

      <div className="results-grid">
        {loading ? (
          <p>Loading...</p>
        ) : listings.length === 0 ? (
          <p>No listings found. Try adjusting your filters.</p>
        ) : (
          listings.map((listing: any) => (
            <div key={listing.listingId} className="result-card">
              <h3>${listing.rent}/month</h3>
              <p><strong>Location:</strong> {listing.address}</p>
              <p><strong>Type:</strong> {listing.propertyType}</p>
              <p>{listing.description?.substring(0, 150)}...</p>
              <button className="btn-contact">Contact Owner</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Resources Component - Display wellness articles, videos, podcasts, and guides
import React, { useState, useEffect } from 'react';
import axios from 'axios'; // HTTP client for API calls
import { useToast } from '../contexts/ToastContext'; // Toast notifications
import LoadingSpinner from './LoadingSpinner'; // Loading indicator
import '../styles/Dashboard.css';

// Resources component - Manages wellness resource library
const Resources = () => {
  const { error } = useToast(); // Error notification function
  const [resources, setResources] = useState([]); // All resources from API
  const [filteredResources, setFilteredResources] = useState([]); // Filtered resources based on category/type
  const [loading, setLoading] = useState(true); // Loading state
  const [selectedCategory, setSelectedCategory] = useState('all'); // Selected category filter
  const [selectedType, setSelectedType] = useState('all'); // Selected type filter (article/video/etc)
  const [searchQuery, setSearchQuery] = useState(''); // Search query text

  // Resource categories for filtering
  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'mental-health', label: 'Mental Health' },
    { value: 'physical-health', label: 'Physical Health' },
    { value: 'nutrition', label: 'Nutrition' },
    { value: 'fitness', label: 'Fitness' },
    { value: 'stress-management', label: 'Stress Management' },
    { value: 'work-life-balance', label: 'Work-Life Balance' },
  ];

  // Resource types for filtering
  const types = [
    { value: 'all', label: 'All Types' },
    { value: 'article', label: 'Articles' },
    { value: 'video', label: 'Videos' },
    { value: 'podcast', label: 'Podcasts' },
    { value: 'guide', label: 'Guides' },
  ];

  // Icons for each resource type
  const typeIcons = {
    article: '📄',
    video: '🎥',
    podcast: '🎙️',
    guide: '📖',
    tool: '🛠️'
  };

  // Fetch resources from API on component mount
  useEffect(() => {
    fetchResources();
  }, []);

  // Filter resources whenever filters or search query changes
  useEffect(() => {
    filterResources();
  }, [resources, selectedCategory, selectedType, searchQuery]);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        error('Please login to view resources');
        setLoading(false);
        return;
      }
      
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/resources`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        setResources(res.data.data || []);
      } else {
        setResources([]);
        error(res.data.error || 'Failed to load resources');
      }
    } catch (err) {
      console.error('Error fetching resources:', err);
      console.error('Error response:', err.response?.data);
      setResources([]);
      error(err.response?.data?.error || err.message || 'Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  const filterResources = () => {
    let filtered = [...resources];

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(r => r.category === selectedCategory);
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter(r => r.type === selectedType);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r => 
        r.title.toLowerCase().includes(query) ||
        r.description.toLowerCase().includes(query) ||
        (r.tags && r.tags.some(tag => tag.toLowerCase().includes(query)))
      );
    }

    setFilteredResources(filtered);
  };

  // Group resources by type
  const groupResourcesByType = () => {
    const grouped = {};
    filteredResources.forEach(resource => {
      const type = resource.type || 'other';
      if (!grouped[type]) {
        grouped[type] = [];
      }
      grouped[type].push(resource);
    });
    return grouped;
  };

  const groupedResources = groupResourcesByType();
  const resourceTypes = Object.keys(groupedResources).sort();

  const handleResourceClick = async (resourceId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.get(
        `${process.env.REACT_APP_API_URL}/api/resources/${resourceId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error('Error viewing resource:', err);
    }
  };

  const formatDuration = (minutes) => {
    if (!minutes) return '';
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="wellness-container">
      <div className="wellness-header" style={{
        background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 50%, #2563eb 100%)',
        borderRadius: '24px',
        padding: '3.5rem 2.5rem',
        marginBottom: '3rem',
        color: 'white',
        boxShadow: '0 8px 32px rgba(37, 99, 235, 0.25)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50%',
          right: '-10%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
          borderRadius: '50%'
        }}></div>
        <h1 style={{ 
          margin: '0 0 1rem 0', 
          fontSize: '2.75rem',
          fontWeight: '800',
          textShadow: '0 2px 12px rgba(0,0,0,0.15)',
          position: 'relative',
          zIndex: 1,
          color: '#ffffff',
          letterSpacing: '-0.02em'
        }}>
          📚 Mental Health Resources
        </h1>
        <p style={{ 
          margin: '0', 
          fontSize: '1.2rem', 
          opacity: 0.95,
          lineHeight: '1.6',
          position: 'relative',
          zIndex: 1,
          color: 'rgba(255, 255, 255, 0.95)',
          fontWeight: '400'
        }}>
          Discover curated articles, videos, podcasts, and guides to support your wellness journey
        </p>
        {filteredResources.length > 0 && (
          <div style={{
            marginTop: '1.5rem',
            padding: '0.75rem 1.5rem',
            background: 'rgba(255,255,255,0.25)',
            backdropFilter: 'blur(12px)',
            borderRadius: '12px',
            display: 'inline-block',
            fontSize: '1rem',
            fontWeight: '600',
            position: 'relative',
            zIndex: 1,
            border: '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
          }}>
            {filteredResources.length} {filteredResources.length === 1 ? 'resource' : 'resources'} found
          </div>
        )}
      </div>

      <div className="resources-filters">
        <div>
          <div className="filter-group">
            <label>
              <span>📂</span>
              <span>Category</span>
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
            >
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>
              <span>🎬</span>
              <span>Type</span>
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="filter-select"
            >
              {types.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredResources.length === 0 ? (
        <div className="empty-state" style={{
          textAlign: 'center',
          padding: '4rem 2rem',
          background: 'rgba(255, 255, 255, 0.98)',
          borderRadius: '20px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔍</div>
          <p style={{ 
            fontSize: '1.2rem', 
            color: '#666',
            marginBottom: '0.5rem',
            fontWeight: '600'
          }}>
            No resources found
          </p>
          <p style={{ fontSize: '1rem', color: '#999' }}>
            Try adjusting your filters or search query
          </p>
        </div>
      ) : (
        resourceTypes.map((type) => (
          <div key={type} className="resource-type-section">
            <div className="resource-type-header">
              <h2 style={{
                fontSize: '2rem',
                fontWeight: '700',
                color: '#5a8fb8',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                margin: 0
              }}>
                <span style={{ fontSize: '2rem' }}>{typeIcons[type] || '📄'}</span>
                <span style={{ textTransform: 'capitalize' }}>{type}s</span>
                <span style={{
                  fontSize: '1rem',
                  fontWeight: '500',
                  color: '#94a3b8',
                  marginLeft: '8px'
                }}>
                  ({groupedResources[type].length})
                </span>
              </h2>
            </div>
            
            <div className="resources-grid">
              {groupedResources[type].map((resource) => (
                <div key={resource.id} className="resource-card" style={{
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  cursor: 'pointer'
                }}>
                  {resource.is_featured && (
                    <div className="featured-badge" style={{
                      background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                      animation: 'pulse 2s infinite'
                    }}>
                      ⭐ Featured
                    </div>
                  )}
                  
                  <div className="resource-header">
                    <span className="resource-type-icon" style={{ fontSize: '2rem' }}>
                      {typeIcons[resource.type] || '📄'}
                    </span>
                    <span className="resource-type" style={{
                      textTransform: 'capitalize',
                      fontWeight: '600'
                    }}>
                      {resource.type}
                    </span>
                  </div>

                  <h3 className="resource-title" style={{
                    fontSize: '1.35rem',
                    lineHeight: '1.4',
                    marginBottom: '0.75rem',
                    minHeight: '3.5rem'
                  }}>
                    {resource.title}
                  </h3>
                  <p className="resource-description" style={{
                    fontSize: '0.95rem',
                    lineHeight: '1.6',
                    color: '#5a6c7d',
                    marginBottom: '1rem',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {resource.description}
                  </p>

                  <div className="resource-meta" style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginBottom: '1rem',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid rgba(90, 143, 184, 0.1)'
                  }}>
                    {resource.duration && (
                      <span className="resource-duration" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.85rem',
                        color: '#666',
                        background: 'rgba(90, 143, 184, 0.1)',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '12px'
                      }}>
                        ⏱️ {formatDuration(resource.duration)}
                      </span>
                    )}
                    {resource.author && (
                      <span className="resource-author" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.85rem',
                        color: '#666',
                        background: 'rgba(90, 143, 184, 0.1)',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '12px'
                      }}>
                        ✍️ {resource.author}
                      </span>
                    )}
                    {resource.views_count > 0 && (
                      <span className="resource-views" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.85rem',
                        color: '#666',
                        background: 'rgba(90, 143, 184, 0.1)',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '12px'
                      }}>
                        👁️ {resource.views_count}
                      </span>
                    )}
                  </div>

                  {resource.tags && resource.tags.length > 0 && (
                    <div className="resource-tags" style={{ marginBottom: '1rem' }}>
                      {resource.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="tag" style={{
                          fontSize: '0.8rem',
                          padding: '0.3rem 0.75rem'
                        }}>
                          {tag}
                        </span>
                      ))}
                      {resource.tags.length > 3 && (
                        <span className="tag" style={{
                          fontSize: '0.8rem',
                          padding: '0.3rem 0.75rem',
                          opacity: 0.7
                        }}>
                          +{resource.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  <a
                    href={resource.content_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="view-resource-btn"
                    onClick={() => handleResourceClick(resource.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      marginTop: 'auto',
                      fontWeight: '600',
                      fontSize: '0.95rem',
                      padding: '0.875rem 1.5rem'
                    }}
                  >
                    <span>View {resource.type === 'video' ? 'Video' : resource.type === 'article' ? 'Article' : 'Resource'}</span>
                    <span>→</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Resources;

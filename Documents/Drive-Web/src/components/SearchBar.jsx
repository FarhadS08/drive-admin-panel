'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import CarAvatar from './CarAvatar';

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16">
      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="14" height="14">
      <path d="M12 3.6a6.3 6.3 0 0 0-6.3 6.2c0 4.7 6.3 10.8 6.3 10.8s6.3-6.1 6.3-10.8A6.3 6.3 0 0 0 12 3.6Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="9.8" r="2.1" fill="currentColor" />
    </svg>
  );
}

export default function SearchBar({ id, placeholder = 'ძიება...', className = '' }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);
  const debounceRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data.success) {
          setResults(data.results);
          setIsOpen(true);
        }
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query]);

  const handleResultClick = (result) => {
    setIsOpen(false);
    setQuery('');

    if (result.type === 'teacher') {
      router.push(`/student/classes/teacher?teacherId=${result.id}`);
    } else if (result.type === 'city') {
      router.push(`/student/classes/teachers?city=${encodeURIComponent(result.name)}`);
    }
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className={`search-bar-wrapper ${className}`} style={{ position: 'relative' }}>
      <label className="student-home-search" htmlFor={id}>
        <input
          id={id}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && results.length > 0 && setIsOpen(true)}
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            onClick={handleClear}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="გასუფთავება"
          >
            <CloseIcon />
          </button>
        ) : (
          <SearchIcon />
        )}
      </label>

      {/* Dropdown Results */}
      {isOpen && (
        <div className="search-dropdown">
          {loading ? (
            <div className="search-dropdown-loading">იძებნება...</div>
          ) : results.length === 0 ? (
            <div className="search-dropdown-empty">არაფერი მოიძებნა</div>
          ) : (
            <>
              {results.map((result, index) => (
                <button
                  key={`${result.type}-${result.id || result.name}-${index}`}
                  className="search-dropdown-item"
                  onClick={() => handleResultClick(result)}
                >
                  {result.type === 'teacher' ? (
                    <>
                      <div className="search-dropdown-avatar">
                        {result.photoURL ? (
                          <img src={result.photoURL} alt={result.name} />
                        ) : (
                          <CarAvatar id={result.id} name={result.name} size={40} />
                        )}
                      </div>
                      <div className="search-dropdown-info">
                        <span className="search-dropdown-name">{result.name}</span>
                        <span className="search-dropdown-meta">
                          <PinIcon /> {result.city} · {result.price} ლარი
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="search-dropdown-icon">
                        <PinIcon />
                      </div>
                      <div className="search-dropdown-info">
                        <span className="search-dropdown-name">{result.name}</span>
                        <span className="search-dropdown-meta">ქალაქი</span>
                      </div>
                    </>
                  )}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

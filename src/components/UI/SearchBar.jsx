import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { SEARCH_DEBOUNCE_MS } from '../../utils/constants';

/**
 * Search bar with debounced input.
 * @param {Object} props
 * @param {string} props.value
 * @param {Function} props.onChange - receives debounced value
 * @param {string} props.placeholder
 */
export function SearchBar({
  value = '',
  onChange,
  placeholder = 'Search recordings...',
  style = {},
}) {
  const [localValue, setLocalValue] = useState(value);
  const timerRef = useRef(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onChange?.(newValue);
    }, SEARCH_DEBOUNCE_MS);
  };

  const handleClear = () => {
    setLocalValue('');
    onChange?.('');
  };

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        ...style,
      }}
    >
      <Search
        size={16}
        color="var(--text-ghost)"
        style={{
          position: 'absolute',
          left: '14px',
          pointerEvents: 'none',
        }}
      />
      <input
        type="text"
        value={localValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="focus-ring"
        style={{
          width: '100%',
          padding: '10px 38px 10px 40px',
          fontSize: '14px',
          fontFamily: "'DM Sans', sans-serif",
          color: 'var(--text-primary)',
          background: 'var(--surface-2)',
          border: '1px solid var(--glass-border)',
          borderRadius: '10px',
          outline: 'none',
          transition: 'all 0.2s',
        }}
      />
      {localValue && (
        <button
          onClick={handleClear}
          style={{
            position: 'absolute',
            right: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '22px',
            height: '22px',
            borderRadius: '6px',
            border: 'none',
            background: 'var(--surface-3)',
            color: 'var(--text-muted)',
            cursor: 'pointer',
          }}
          aria-label="Clear search"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
}

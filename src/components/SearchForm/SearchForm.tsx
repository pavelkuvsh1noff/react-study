import { useState, type SubmitEvent } from 'react';

import './SearchForm.css';
import type { Units } from '../../types/weather';

interface SearchFormProps {
  unit: Units;
  onUnitChange: (unit: Units) => void;
  onSearch: (city: string) => void;
}

export function SearchForm({ unit, onUnitChange, onSearch }: SearchFormProps) {
  const [cityInput, setCityInput] = useState('');

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = cityInput.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  };

  return (
    <section className="search">
      <form className="search__form" onSubmit={handleSubmit}>
        <input
          className="search__form_input"
          id="search_city"
          type="text"
          name="search_city"
          value={cityInput}
          onChange={(e) => setCityInput(e.target.value)}
          placeholder="Введи город..."
          required
        />
        <button className="search__form_button" type="submit">
          поиск
        </button>
      </form>
      <div className="search__units">
        <button
          className={`search__units_button search__units_button-metric ${unit === 'metric' ? 'disabled' : ''}`}
          type="button"
          onClick={() => onUnitChange('metric')}
        >
          °C
        </button>
        <button
          className={`search__units_button search__units_button-metric ${unit === 'imperial' ? 'disabled' : ''}`}
          type="button"
          onClick={() => onUnitChange('imperial')}
        >
          °F
        </button>
      </div>
    </section>
  );
}

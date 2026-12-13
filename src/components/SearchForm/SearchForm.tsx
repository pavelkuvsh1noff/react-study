import { useState, type SubmitEvent } from 'react';

import './SearchForm.css';

export type UnitSystem = 'metric' | 'imperial';

interface SearchFormProps {
  unit: UnitSystem;
  onUnitChange: (unit: UnitSystem) => void;
  onSearch: (city: string) => void;
}

export function SearchForm({ unit, onUnitChange, onSearch }: SearchFormProps) {
  const [cityInput, setCityInput] = useState('');

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('1. Форма отправлена, введено:', cityInput); // <-- проверка отправки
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
          placeholder="Type city..."
          required
        />
        <button className="search__form_button" type="submit">
          search
        </button>
      </form>
      <div className="search__units">
        <button
          className={`search__units_button search__units_button-metric ${unit === 'metric' ? 'disabled' : ''}`}
          type="button"
          onClick={() => onUnitChange('metric')}
        >
          °C, м/с
        </button>
        <button
          className={`search__units_button search__units_button-metric ${unit === 'imperial' ? 'disabled' : ''}`}
          type="button"
          onClick={() => onUnitChange('imperial')}
        >
          °F, mph
        </button>
      </div>
    </section>
  );
}

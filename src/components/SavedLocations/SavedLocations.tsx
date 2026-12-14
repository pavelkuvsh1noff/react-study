import type { SavedLocation } from '../../types/weather';
import { getWeatherDescription } from '../../utils/weatherCode';
import './SavedLocations.css';

interface SavedLocationsProps {
  items: SavedLocation[];
  onRefresh: (item: SavedLocation) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({ items, onRefresh, onRemove }: SavedLocationsProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section className="saved">
      <h2 className="saved__heading">Сохранённые города</h2>
      <ul className="saved__list">
        {items.map((item) => {
          const isLoading = item.status === 'loading';
          const unitSymbol = item.units === 'metric' ? '°C' : '°F';

          return (
            <li key={item.id} className="saved__item">
              <h3 className="saved__item-title">{item.name}</h3>

              {item.weather && (
                <>
                  <p className="saved__text">
                    Температура: {item.weather.temp} {unitSymbol}
                  </p>
                  <p className="saved__text">Погода: {getWeatherDescription(item.weather.code)}</p>
                  <small className="saved__time">
                    Обновлено: {new Date(item.weather.fetchedAt).toLocaleTimeString()}
                  </small>
                </>
              )}

              {item.status === 'error' && item.error && (
                <p className="saved__error">{item.error}</p>
              )}

              <div className="saved__actions">
                <button
                  className="actions__button"
                  type="button"
                  disabled={isLoading}
                  onClick={() => onRefresh(item)}
                >
                  {isLoading ? 'Обновление...' : 'Обновить'}
                </button>
                <button className="actions__button" type="button" onClick={() => onRemove(item.id)}>
                  Удалить
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

import './SearchForm.css';

export function SearchForm() {
  return (
    <section className="search">
      <form className="search__form">
        <input className="search__form_input" />
        <button className="search__form_button">search</button>
      </form>
      <div className="search__units">
        <button className="search__units_button search__units_button-metric" type="button">
          °C, м/с
        </button>
        <button className="search__units_button search__units_button-imperial" type="button">
          °F, mph
        </button>
      </div>
    </section>
  );
}

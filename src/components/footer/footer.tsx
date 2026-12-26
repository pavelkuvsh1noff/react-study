import './footer.css';

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__wrapper">
        <a
          className="footer__link"
          href="https://github.com/pavelkuvsh1noff"
          target="_blank"
          rel="noopener noreferrer"
        >
          pavelkuvsh1noff
        </a>
        <p className="footer__text">©2026</p>
        <a
          className="footer__link"
          href="https://rs.school/courses/reactjs"
          target="_blank"
          rel="noopener noreferrer"
        >
          RS School React Course
        </a>
      </div>
    </footer>
  );
}

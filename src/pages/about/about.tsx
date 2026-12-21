import './about.css';

export function AboutPage() {
  return (
    <main className="main about">
      <div className="about__wrapper">
        <h2 className="about__title">About</h2>
        <p className="about__text">
          Welcome to the Rick and Morty multiverse! This pet project was built to practice
          single-page application navigation using React Router.
        </p>
        <p className="about__text">
          It demonstrates how to work with nested routes, pagination, and dynamic URL parameters to
          display detailed character cards. All up-to-date information is powered by the open Rick
          and Morty API.
        </p>
        <p className="about__text">
          Created by{' '}
          <a
            className="about__link"
            href="https://github.com/pavelkuvsh1noff"
            target="_blank"
            rel="noopener noreferrer"
          >
            Pavel Kuvshinov
          </a>{' '}
          as learning project in the{' '}
          <a
            className="about__link"
            href="https://rs.school/courses/reactjs"
            target="_blank"
            rel="noopener noreferrer"
          >
            RS School React Course
          </a>
          .
        </p>
      </div>
    </main>
  );
}

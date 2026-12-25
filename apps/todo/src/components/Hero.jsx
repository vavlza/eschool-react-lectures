import { useTasks } from '../context/TaskContext.js';

function Hero() {
  const { totalCount, activeCount, doneCount } = useTasks();

  return (
    <section className="hero">
      <div>
        <p className="eyebrow">Доска задач</p>
        <h1>Список задач</h1>
        <p className="hero-text">
          Добавляйте задачи и переводите их из статуса в статус: кнопками в строке или чекбоксом.
        </p>
      </div>

      <div className="stats">
        <article className="stat-card">
          <span>Всего задач</span>
          <strong>{totalCount}</strong>
        </article>
        <article className="stat-card">
          <span>В работе</span>
          <strong>{activeCount}</strong>
        </article>
        <article className="stat-card">
          <span>Завершено</span>
          <strong>{doneCount}</strong>
        </article>
      </div>
    </section>
  );
}

export default Hero;

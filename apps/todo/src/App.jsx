// Стили подтягивает App, а не main: лекция грузит именно App, и стили должны приехать вместе с ним
import './index.css';
import Hero from './components/Hero.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import TaskProvider from './context/TaskProvider.jsx';

function App() {
  return (
    <TaskProvider>
      {/* Корень, к которому привязаны стили приложения: страница лекции остаётся со своими */}
      <div className="todo-app">
        <div className="app">
          <Hero />

          <section className="panel">
            <TaskForm />
            <TaskFilters />
            <TaskList />
          </section>
        </div>
      </div>
    </TaskProvider>
  );
}

export default App;

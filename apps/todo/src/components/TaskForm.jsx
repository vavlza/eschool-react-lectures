import { memo } from 'react';
import { useTasks } from '../context/TaskContext.js';

function TaskForm() {
  const { title, setTitle, addTask } = useTasks();

  return (
    <form className="task-form" onSubmit={addTask}>
      <label className="task-form-field">
        <span>Новая задача</span>
        <input
          type="text"
          name="title"
          placeholder="Например, заказать воду"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <button type="submit">Добавить</button>
    </form>
  );
}

export default memo(TaskForm);

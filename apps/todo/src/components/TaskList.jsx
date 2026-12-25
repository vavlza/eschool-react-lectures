import { memo } from 'react';
import TaskCard from './TaskCard.jsx';
import { useTasks } from '../context/TaskContext.js';

function TaskList() {
  const { filteredTasks } = useTasks();

  return (
    <div className="task-list">
      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <h2>По этому фильтру задач нет</h2>
          <p>Выберите другой фильтр или добавьте задачу.</p>
        </div>
      ) : (
        filteredTasks.map((task) => <TaskCard key={task.id} task={task} />)
      )}
    </div>
  );
}

export default memo(TaskList);

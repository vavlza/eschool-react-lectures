import { useState } from 'react';

const PAYLOAD = `<img src=x onerror="alert('Украдены куки!')">`;

const JsxXss = () => {
  const [text, setText] = useState('');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <input
          className="input flex-1"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="button" className="btn-secondary" onClick={() => setText(PAYLOAD)}>
          Вставить вредоносный текст
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card">
          <p className="muted mb-2">{'{text}'}</p>
          {/* Значение в фигурных скобках экранируется и выводится как текст */}
          <p className="break-words">{text}</p>
        </div>
        <div className="card">
          <p className="muted mb-2">dangerouslySetInnerHTML</p>
          {/* А здесь экранирование отключено сознательно */}
          <div dangerouslySetInnerHTML={{ __html: text }} />
        </div>
      </div>
    </div>
  );
};

export default JsxXss;
